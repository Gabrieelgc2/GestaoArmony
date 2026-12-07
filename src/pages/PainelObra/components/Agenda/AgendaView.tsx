import { useEffect, useMemo, useState } from "react";
import {
  fetchAgenda,
  fetchAgendaSummary,
  fetchCalendar,
} from "../../../../utils/obra/obraRpc";
import { dateKey, dayBounds, recifeToday } from "@/utils/DataConfig";
import { AppointmentCard } from "./AppointmentCard";
import { getErrorMessage } from "@/utils/obra/obra";
import type { AgendaSummary, AppointmentRow, CalendarDay } from "@/types/obra";

type Props = { onChanged: () => void };

export default function AgendaView({ onChanged }: Props) {
  const today = recifeToday();
  const [month, setMonth] = useState(() => new Date(`${today}T12:00:00-03:00`));
  const [selectedDay, setSelectedDay] = useState(today);
  const [summary, setSummary] = useState<AgendaSummary | null>(null);
  const [days, setDays] = useState<CalendarDay[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
  const monthValue = `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, "0")}-01`;
  const monthLabel = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(month);
  const firstWeekday = monthStart.getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const calendarMap = useMemo(() => new Map(days.map((day) => [
    day.dia.slice(0, 10),
    day])),
    [days]);

  useEffect(() => {
    let active = true;
    const [from, until] = selectedDay ? dayBounds(selectedDay) : ["", ""];
    Promise.all([
      fetchAgendaSummary(),
      fetchCalendar(monthValue),
      selectedDay ? fetchAgenda(from, until) : fetchAgenda(),
    ])
      .then(([agendaSummary, calendar, agenda]) => {
        if (!active) return;
        setSummary(agendaSummary);
        setDays(calendar);
        setAppointments(agenda);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) setError(getErrorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [monthValue, selectedDay]);

  async function refresh() {
    const [from, until] = selectedDay ? dayBounds(selectedDay) : ["", ""];
    try {
      const [agendaSummary, calendar, agenda] = await Promise.all([
        fetchAgendaSummary(),
        fetchCalendar(monthValue),
        selectedDay ? fetchAgenda(from, until) : fetchAgenda(),
      ]);
      setSummary(agendaSummary);
      setDays(calendar);
      setAppointments(agenda);
      setError("");
      onChanged();
    } catch (cause) {
      setError(getErrorMessage(cause));
    }
  }

  function moveMonth(amount: number) {
    const next = new Date(month.getFullYear(), month.getMonth() + amount, 1);
    setLoading(true);
    setMonth(next);
    setSelectedDay(dateKey(next));
  }

  function selectDay(value: string) {
    setLoading(true);
    setSelectedDay(value);
  }

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["Hoje", summary?.hoje ?? 0, "visitas"],
          ["Próximas", summary?.proximas ?? 0, "agendadas"],
          ["Atrasadas", summary?.atrasadas ?? 0, "horário passou"],
        ].map(([label, amount, description]) => (
          <section key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
            <p className="text-2xl font-bold">{amount}</p>
            <p className="text-xs text-slate-500">{description}</p>
          </section>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-3">
            <button aria-label="Mês anterior" onClick={() => moveMonth(-1)} className="rounded-lg border border-slate-200 px-3 py-1">‹</button>
            <h2 className="flex-1 font-bold capitalize">{monthLabel}</h2>
            <button aria-label="Próximo mês" onClick={() => moveMonth(1)} className="rounded-lg border border-slate-200 px-3 py-1">›</button>
            <button onClick={() => {
              const now = new Date(`${today}T12:00:00-03:00`);
              setLoading(true);
              setMonth(now);
              selectDay(today);
            }} className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold">Hoje</button>
            <button onClick={() => selectDay("")} className={`rounded-lg border px-3 py-1 text-xs font-semibold ${selectedDay ? "border-slate-200" : "border-blue-300 bg-blue-50 text-blue-800"}`}>
              Todas
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"].map((day) => (
              <span key={day} className="py-1 text-center text-[10px] font-bold text-slate-400">{day}</span>
            ))}
            {Array.from({ length: firstWeekday }, (_, index) => <span key={`blank-${index}`} />)}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const date = new Date(month.getFullYear(), month.getMonth(), index + 1);
              const key = dateKey(date);
              const totals = calendarMap.get(key);
              return (
                <button
                  key={key}
                  aria-label={new Intl.DateTimeFormat("pt-BR", { dateStyle: "full" }).format(date)}
                  aria-pressed={selectedDay === key}
                  onClick={() => selectDay(key)}
                  className={`flex min-h-12 flex-col items-center justify-center rounded-lg border p-1 text-sm ${selectedDay === key ? "border-blue-600 bg-blue-50" : "border-slate-100 hover:border-blue-200"
                    }`}
                >
                  <span className="font-semibold">{index + 1}</span>
                  {totals && (
                    <span className="flex gap-1 text-[9px] font-bold">
                      {totals.atrasadas > 0 && <span className="text-red-500">●{totals.atrasadas}</span>}
                      {totals.agendadas > 0 && <span className="text-yellow-500">●{totals.agendadas}</span>}
                      {totals.executadas > 0 && <span className="text-emerald-400">●{totals.executadas}</span>}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-3 text-[11px] text-gray-600">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-red-500 border border-rose-200 " />
              Atrasada
            </span>

            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-yellow-500 border border-yellow-200" />
              Pendente
            </span>

            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-emerald-400 border border-emerald-200" />
              Concluída
            </span>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-bold text-slate-200">{selectedDay ? `Visitas de ${new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "America/Recife" }).format(new Date(`${selectedDay}T12:00:00-03:00`))}` : "Todas as minhas visitas"}</h2>
          {loading && <p className="text-sm text-slate-200">Carregando agenda...</p>}
          {!loading && appointments.length === 0 && (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              Nenhuma visita para este dia.
            </p>
          )}
          {appointments.map((appointment) => (
            <AppointmentCard key={appointment.visita_id} appointment={appointment} onRefresh={refresh} onError={setError} />
          ))}
        </section>
      </div>
    </div>
  );
}