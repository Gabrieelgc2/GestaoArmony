import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MedicaoProvider, useMedicao } from "@/components/medicao/MedicaoProvider";
import { ModalMedicao } from "@/components/medicao/ModalMedicao";
import type { AppointmentRow, PermissoesMedicao } from "@/types/obra";
import type { AbaMedicao } from "@/types/medicao.types";
import { dateKey } from "@/utils/DataConfig";
import { getErrorMessage } from "@/utils/obra/obra";
import { fetchAgenda, fetchAgendaSummary, fetchCalendar } from "../ObraRpc";
import { AppointmentCard } from "./AppointmentCard";
import { useAgendaView } from "./useAgendaView";

function AgendaViewContent() {
  const {
    month,
    selectedDay,
    error,
    setError,
    monthValue,
    monthLabel,
    firstWeekday,
    daysInMonth,
    selectedDayHeading,
    moveMonth,
    goToToday,
    selectDay,
    buildCalendarMap,
    getSelectedDayBounds,
  } = useAgendaView();
  const { abrirMedicao } = useMedicao();
  const [selectedAppointment, setSelectedAppointment] =
    useState<AppointmentRow | null>(null);
  const [selectedPermissions, setSelectedPermissions] =
    useState<PermissoesMedicao | null>(null);

  const { data: days = [] } = useQuery({
    queryKey: ["painel-obra", "calendar", monthValue],
    queryFn: () => fetchCalendar(monthValue),
  });

  const { data: summary } = useQuery({
    queryKey: ["painel-obra", "agenda-summary"],
    queryFn: fetchAgendaSummary,
  });

  const {
    data: appointments = [],
    isLoading,
    error: queryError,
  } = useQuery({
    queryKey: ["painel-obra", "appointments", selectedDay],
    queryFn: () => {
      const bounds = getSelectedDayBounds();
      if (!bounds) return fetchAgenda();
      return fetchAgenda(bounds[0], bounds[1]);
    },
  });

  const errorMessage = error || (queryError ? getErrorMessage(queryError) : "");
  const calendarMap = useMemo(() => buildCalendarMap(days), [buildCalendarMap, days]);
  const openMedicao = useCallback(
    (
      appointment: AppointmentRow,
      permissions: PermissoesMedicao,
      abaInicial: AbaMedicao,
    ) => {
      setSelectedAppointment(appointment);
      setSelectedPermissions(permissions);
      abrirMedicao(appointment.obra_hetmo, abaInicial);
    },
    [abrirMedicao],
  );

  return (
    <div className="space-y-4">
      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
        >
          {errorMessage}
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["Hoje", summary?.hoje ?? 0, "visitas"],
          ["Próximas", summary?.proximas ?? 0, "agendadas"],
          ["Atrasadas", summary?.atrasadas ?? 0, "horário passou"],
        ].map(([label, amount, description]) => (
          <section
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              {label}
            </p>
            <p className="text-2xl font-bold">{amount}</p>
            <p className="text-xs text-slate-500">{description}</p>
          </section>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-3">
            <button
              type="button"
              aria-label="Mês anterior"
              onClick={() => moveMonth(-1)}
              className="rounded-lg border border-slate-200 px-3 py-1"
            >
              ‹
            </button>
            <h2 className="flex-1 font-bold capitalize">{monthLabel}</h2>
            <button
              type="button"
              aria-label="Próximo mês"
              onClick={() => moveMonth(1)}
              className="rounded-lg border border-slate-200 px-3 py-1"
            >
              ›
            </button>
            <button
              type="button"
              onClick={goToToday}
              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold"
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={() => selectDay("")}
              className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                selectedDay
                  ? "border-slate-200"
                  : "border-blue-300 bg-blue-50 text-blue-800"
              }`}
            >
              Todas
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"].map((day) => (
              <span
                key={day}
                className="py-1 text-center text-[10px] font-bold text-slate-400"
              >
                {day}
              </span>
            ))}
            {Array.from({ length: firstWeekday }, (_, index) => (
              <span key={`blank-${index}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const date = new Date(
                month.getFullYear(),
                month.getMonth(),
                index + 1,
              );
              const key = dateKey(date);
              const totals = calendarMap.get(key);
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={new Intl.DateTimeFormat("pt-BR", {
                    dateStyle: "full",
                  }).format(date)}
                  aria-pressed={selectedDay === key}
                  onClick={() => selectDay(key)}
                  className={`flex min-h-12 flex-col items-center justify-center rounded-lg border p-1 text-sm ${
                    selectedDay === key
                      ? "border-blue-600 bg-blue-50"
                      : "border-slate-100 hover:border-blue-200"
                  }`}
                >
                  <span className="font-semibold">{index + 1}</span>
                  {totals && (
                    <span className="flex gap-1 text-sm font-bold">
                      {totals.atrasadas > 0 && (
                        <span className="text-red-500">●{totals.atrasadas}</span>
                      )}
                      {totals.agendadas > 0 && (
                        <span className="text-yellow-500">●{totals.agendadas}</span>
                      )}
                      {totals.executadas > 0 && (
                        <span className="text-emerald-400">
                          ●{totals.executadas}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-3 text-[11px] text-gray-600">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-red-500 border border-rose-200" />
              Atrasada
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-yellow-500 border border-yellow-200" />
              Agendadas
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-emerald-400 border border-emerald-200" />
              Concluída
            </span>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-bold text-black">{selectedDayHeading}</h2>
          {isLoading && <p className="text-sm text-slate-500">Carregando agenda...</p>}
          {!isLoading && appointments.length === 0 && (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              Nenhuma visita para este dia.
            </p>
          )}
          {appointments.map((appointment) => (
            <AppointmentCard
              key={appointment.visita_id}
              appointment={appointment}
              onError={setError}
              onOpenMedicao={openMedicao}
            />
          ))}
        </section>
      </div>
      <ModalMedicao
        obraNumero={selectedAppointment ? String(selectedAppointment.numero) : null}
        cliente={selectedAppointment?.cliente ?? null}
        empresa={selectedAppointment?.empresa_nome ?? null}
        obraItensTipologias={
          selectedAppointment
            ? {
                obra_hetmo: selectedAppointment.obra_hetmo,
                numero: selectedAppointment.numero,
                versao: selectedAppointment.versao,
              }
            : null
        }
        podeVer={Boolean(selectedPermissions?.pode_ver)}
        podeMedir={Boolean(selectedPermissions?.pode_medir)}
        podeCoordenar={Boolean(
          selectedPermissions?.pode_associar_tipologia,
        )}
        onNotify={setError}
      />
    </div>
  );
}

export function AgendaView() {
  return (
    <MedicaoProvider>
      <AgendaViewContent />
    </MedicaoProvider>
  );
}

export default AgendaView;
