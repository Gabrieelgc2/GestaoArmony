export function appointmentParticipants(value: unknown): string {
  const people = Array.isArray(value) ? value : value == null ? [] : [value];
  return people
    .map((person: unknown) => {
      if (typeof person === "string") return person;
      if (typeof person !== "object" || person === null || !("nome" in person)) return "";
      return typeof person.nome === "string" ? person.nome : "";
    })
    .filter(Boolean)
    .join(", ");
}