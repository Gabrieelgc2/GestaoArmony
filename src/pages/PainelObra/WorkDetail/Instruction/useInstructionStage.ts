import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { InstructionDetail } from "@/types/obra";
import { toDateTimeInput, toRecifeIso } from "@/utils/DataConfig";
import { getErrorMessage } from "@/utils/obra/obra";
import {
  cancelVisit,
  dismissInstruction,
  fetchScheduleConflicts,
  recordVisitExecution,
  reopenInstruction,
  rescheduleVisit,
  scheduleVisit,
  setVisitParticipants,
} from "../../ObraRpc";

interface UseInstructionStageOptions {
  workId: number;
  detail: InstructionDetail;
  onSuccess: () => Promise<void>;
}

export function useInstructionStage({
  workId,
  detail,
  onSuccess,
}: UseInstructionStageOptions) {
  const [start, setStart] = useState(toDateTimeInput(detail.instrucao_inicio));
  const [search, setSearch] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [checkingConflicts, setCheckingConflicts] = useState(false);
  const [error, setError] = useState("");

  const actionMutation = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    onSuccess: async () => {
      setError("");
      await onSuccess();
    },
    onError: (cause) => {
      setError(getErrorMessage(cause));
    },
  });

  function toggleUser(userId: string, checked: boolean) {
    setSelectedUsers((current) =>
      checked ? [...current, userId] : current.filter((id) => id !== userId),
    );
  }

  async function scheduleOrReschedule() {
    setError("");
    const startIso = toRecifeIso(start);

    if (detail.instrucao_visita_id) {
      const visitId = detail.instrucao_visita_id;
      actionMutation.mutate(() => rescheduleVisit(visitId, startIso, reason));
      return;
    }

    setCheckingConflicts(true);
    let conflicts: Record<string, unknown>[];
    try {
      conflicts = await fetchScheduleConflicts(selectedUsers, startIso);
    } catch (cause) {
      setError(getErrorMessage(cause));
      return;
    } finally {
      setCheckingConflicts(false);
    }

    if (
      conflicts.length &&
      !window.confirm(
        "Há conflito de horário para um ou mais participantes. Deseja agendar mesmo assim?",
      )
    ) {
      return;
    }

    actionMutation.mutate(() =>
      scheduleVisit(workId, startIso, selectedUsers, reason),
    );
  }

  function updateParticipants() {
    if (!detail.instrucao_visita_id) return;
    const visitId = detail.instrucao_visita_id;
    actionMutation.mutate(() => setVisitParticipants(visitId, selectedUsers));
  }

  function cancel() {
    if (!detail.instrucao_visita_id) return;
    const visitId = detail.instrucao_visita_id;
    actionMutation.mutate(() => cancelVisit(visitId, reason));
  }

  function recordExecution() {
    if (!detail.instrucao_visita_id) return;
    const visitId = detail.instrucao_visita_id;
    const executedAt = toRecifeIso(start);
    actionMutation.mutate(() => recordVisitExecution(visitId, executedAt, null));
  }

  function dismiss() {
    actionMutation.mutate(() => dismissInstruction(workId, reason));
  }

  function reopen() {
    actionMutation.mutate(() => reopenInstruction(workId));
  }

  return {
    start,
    setStart,
    search,
    setSearch,
    selectedUsers,
    toggleUser,
    reason,
    setReason,
    checkingConflicts,
    isMutating: actionMutation.isPending,
    error,
    scheduleOrReschedule,
    updateParticipants,
    cancel,
    recordExecution,
    dismiss,
    reopen,
  };
}
