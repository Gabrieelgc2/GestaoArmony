import { z } from "zod";
import {
  cancelVisit,
  dismissInstruction,
  fetchScheduleConflicts,
  recordVisitExecution,
  reopenInstruction,
  rescheduleVisit,
  scheduleVisit,
  setVisitParticipants,
} from "./obraRpc";

const requiredText = (message: string) => z.string().trim().min(1, message);

export const scheduleVisitSchema = z.object({
  start: requiredText("Informe data e horário da visita."),
  participants: z.array(requiredText("Participante inválido.")).min(1, "Selecione ao menos um participante."),
  observation: z.string().trim().transform((value) => value || null),
});

export const rescheduleVisitSchema = z.object({
  visitId: requiredText("Visita não encontrada."),
  start: requiredText("Informe data e horário da visita."),
  reason: requiredText("Informe o motivo da remarcação."),
});

export const updateVisitParticipantsSchema = z.object({
  visitId: requiredText("Visita não encontrada."),
  participants: z.array(requiredText("Participante inválido.")).min(1, "Selecione ao menos um participante."),
});

export const cancelVisitSchema = z.object({
  visitId: requiredText("Visita não encontrada."),
  reason: requiredText("Informe o motivo do cancelamento."),
});

export const dismissInstructionSchema = z.object({
  workId: z.number().int().positive("Obra inválida."),
  justification: requiredText("Informe o motivo da dispensa."),
});

export const recordVisitExecutionSchema = z.object({
  visitId: requiredText("Visita não encontrada."),
  start: requiredText("Informe data e horário da visita."),
});

export const reopenInstructionSchema = z.object({
  workId: z.number().int().positive("Obra inválida."),
});

type Perform = (action: () => Promise<unknown>) => Promise<boolean>;

type VisitScheduleContext = {
  perform: Perform;
  setCheckingConflicts: (checking: boolean) => void;
  confirmConflict: (message: string) => boolean;
};

function parse<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new Error(result.error.issues[0]?.message ?? "Dados inválidos.");
  }
  return result.data;
}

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
    const valid = parse(rescheduleVisitSchema, {
      visitId: input.visitId,
      start: input.start,
      reason: input.reason,
    });
    await context.perform(() => rescheduleVisit(valid.visitId, valid.start, valid.reason));
    return;
  }

  const valid = parse(scheduleVisitSchema, {
    start: input.start,
    participants: input.participants,
    observation: input.reason,
  });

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

  await context.perform(() =>
    scheduleVisit(input.workId, valid.start, valid.participants, valid.observation),
  );
}

export async function updateInstructionParticipants(
  input: { visitId: string | null; participants: string[] },
  perform: Perform,
) {
  const valid = parse(updateVisitParticipantsSchema, input);
  await perform(() => setVisitParticipants(valid.visitId, valid.participants));
}

export async function cancelScheduledVisit(
  input: { visitId: string | null; reason: string },
  perform: Perform,
) {
  const valid = parse(cancelVisitSchema, input);
  await perform(() => cancelVisit(valid.visitId, valid.reason));
}

export async function dismissWorkInstruction(
  input: { workId: number; justification: string },
  perform: Perform,
) {
  const valid = parse(dismissInstructionSchema, input);
  await perform(() => dismissInstruction(valid.workId, valid.justification));
}

export async function recordScheduledVisitExecution(
  visitId: string | null,
  start: string,
  perform: Perform,
) {
  const valid = parse(recordVisitExecutionSchema, {
    visitId,
    start,
  });
  await perform(() => recordVisitExecution(valid.visitId, valid.start, null));
}

export async function reopenWorkInstruction(workId: number, perform: Perform) {
  const valid = parse(reopenInstructionSchema, { workId });
  await perform(() => reopenInstruction(valid.workId));
}
