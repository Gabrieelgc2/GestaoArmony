import type { AppointmentRow } from "@/types/obra";

export function appointmentParticipants(value: AppointmentRow["participantes"]) {
  return (value ?? []).map((person) => typeof person === "string" ? person : person.nome).join(", ");
}