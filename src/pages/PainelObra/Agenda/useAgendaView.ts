import { useState } from "react";
import type { CalendarDay } from "@/types/obra";
import { dateKey, dayBounds, recifeToday } from "@/utils/DataConfig";

export function useAgendaView() {
  const [today] = useState(() => recifeToday());
  const [month, setMonth] = useState(() => new Date(`${today}T12:00:00-03:00`));
  const [selectedDay, setSelectedDay] = useState(today);
  const [error, setError] = useState("");

  const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
  const monthValue = `${monthStart.getFullYear()}-${String(
    monthStart.getMonth() + 1,
  ).padStart(2, "0")}-01`;
  const monthLabel = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(month);
  const firstWeekday = monthStart.getDay();
  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();

  function moveMonth(amount: number) {
    const next = new Date(month.getFullYear(), month.getMonth() + amount, 1);
    setMonth(next);
    setSelectedDay(dateKey(next));
  }

  function goToToday() {
    const now = new Date(`${today}T12:00:00-03:00`);
    setMonth(now);
    setSelectedDay(today);
  }

  function selectDay(value: string) {
    setSelectedDay(value);
  }

  function buildCalendarMap(days: CalendarDay[]) {
    return new Map(days.map((day) => [day.dia.slice(0, 10), day]));
  }

  function getSelectedDayBounds() {
    return selectedDay ? dayBounds(selectedDay) : null;
  }

  const selectedDayHeading = selectedDay
    ? `Visitas de ${new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "long",
        timeZone: "America/Recife",
      }).format(new Date(`${selectedDay}T12:00:00-03:00`))}`
    : "Todas as minhas visitas";

  return {
    today,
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
  };
}
