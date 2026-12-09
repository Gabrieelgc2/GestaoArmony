import { describe, expect, it } from "vitest";
import { appointmentParticipants } from "../src/utils/Agenda";

describe("appointmentParticipants", () => {
  it("formats participant arrays containing objects or names", () => {
    expect(appointmentParticipants([
      { usuario_id: "user-1", nome: "Ana" },
      "Bruno",
    ])).toBe("Ana, Bruno");
  });

  it("handles a participant returned as a scalar string or object", () => {
    expect(appointmentParticipants("Ana")).toBe("Ana");
    expect(appointmentParticipants({ nome: "Bruno" })).toBe("Bruno");
  });

  it("returns an empty string for null or unsupported data instead of throwing", () => {
    expect(appointmentParticipants(null)).toBe("");
    expect(appointmentParticipants({ participante: "Ana" })).toBe("");
  });
});
