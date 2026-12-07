import { formatDate } from "@/pages/Coordenador/DateLogic";

export function formatWorkDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : formatDate(date);
}
