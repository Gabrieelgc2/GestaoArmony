import {
  cancelVisit,
  dismissInstruction,
  fetchScheduleConflicts,
  recordVisitExecution,
  reopenInstruction,
  rescheduleVisit,
  scheduleVisit,
  setVisitParticipants,
} from "@/pages/PainelObra/ObraRpc";

type Perform = (
  action: () => Promise<unknown>,
  reportError?: boolean,
) => Promise<boolean>;

type VisitScheduleContext = {
  perform: Perform;
  setCheckingConflicts: (checking: boolean) => void;
  confirmConflict: (message: string) => boolean;
};

export async function scheduleOrRescheduleInstruction(
  input: {
    workId: number;
    visitId: string | null;
    start: string;
    participants: string[];
    reason: string;
  },
  context: VisitScheduleContext,
) {
  if (input.visitId) {
    const valid = {
      visitId: input.visitId,
      start: input.start,
      reason: input.reason,
    };
    await context.perform(
      () => rescheduleVisit(valid.visitId, valid.start, valid.reason),
      false,
    );
    return;
  }

  const valid = {
    start: input.start,
    participants: input.participants,
    observation: input.reason,
  };

  context.setCheckingConflicts(true);
  let conflicts: Record<string, unknown>[];
  try {
    conflicts = await fetchScheduleConflicts(valid.participants, valid.start);
  } finally {
    context.setCheckingConflicts(false);
  }

  if (
    conflicts.length &&
    !context.confirmConflict("Há conflito de horário para um ou mais participantes. Deseja agendar mesmo assim?")
  ) {
    return;
  }

  await context.perform(
    () =>
      scheduleVisit(input.workId, valid.start, valid.participants, valid.observation),
    false,
  );
}

export async function updateInstructionParticipants(
  input: { visitId: string | null; participants: string[] },
  perform: Perform,
) {
  if (input.visitId === null) return;

  const valid = {
    visitId: input.visitId,
    participants: input.participants,
  };
  await perform(
    () => setVisitParticipants(valid.visitId, valid.participants),
    false,
  );
}

export async function cancelScheduledVisit(
  input: { visitId: string | null; reason: string },
  perform: Perform,
) {
  if (input.visitId === null) return;

  const valid = {
    visitId: input.visitId,
    reason: input.reason,
  };
  await perform(() => cancelVisit(valid.visitId, valid.reason), false);
}

export async function dismissWorkInstruction(
  input: { workId: number; justification: string },
  perform: Perform,
) {
  const valid = {
    workId: input.workId,
    justification: input.justification,
  };
  await perform(
    () => dismissInstruction(valid.workId, valid.justification),
    false,
  );
}

export async function recordScheduledVisitExecution(
  visitId: string | null,
  start: string,
  perform: Perform,
) {
  if (visitId === null) return;

  const valid = {
    visitId,
    start,
  };
  await perform(
    () => recordVisitExecution(valid.visitId, valid.start, null),
    false,
  );
}

export async function reopenWorkInstruction(workId: number, perform: Perform) {
  const valid = {
    workId
  };
  await perform(() => reopenInstruction(valid.workId), false);
}