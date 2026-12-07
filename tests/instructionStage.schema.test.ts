import { describe, expect, it } from "vitest";
import {
  cancelVisitSchema,
  rescheduleVisitSchema,
  scheduleVisitSchema,
  updateVisitParticipantsSchema,
} from "../src/utils/obra/instructionsStage";

describe("InstructionStage schemas", () => {
  it("requires a visit time and at least one participant to schedule", () => {
    expect(scheduleVisitSchema.safeParse({
      start: "2026-12-10T09:00:00-03:00",
      participants: [],
      observation: "",
    }).success).toBe(false);
  });

  it("normalizes an optional scheduling observation", () => {
    const result = scheduleVisitSchema.safeParse({
      start: "2026-12-10T09:00:00-03:00",
      participants: [" user-1 "],
      observation: "  ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.participants).toEqual(["user-1"]);
      expect(result.data.observation).toBeNull();
    }
  });

  it("requires a reason to reschedule or cancel a visit", () => {
    const visit = { visitId: "visit-1", reason: "  " };

    expect(rescheduleVisitSchema.safeParse({
      ...visit,
      start: "2026-12-10T09:00:00-03:00",
    }).success).toBe(false);
    expect(cancelVisitSchema.safeParse(visit).success).toBe(false);
  });

  it("requires participants and a visit ID when updating participants", () => {
    expect(updateVisitParticipantsSchema.safeParse({
      visitId: "visit-1",
      participants: [],
    }).success).toBe(false);
  });
});
