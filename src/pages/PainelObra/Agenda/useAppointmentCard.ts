import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AppointmentRow } from "@/types/obra";
import { recifeToday, toRecifeIso } from "@/utils/DataConfig";
import { getErrorMessage } from "@/utils/obra/obra";
import {
  cancelVisitChangeRequest,
  recordVisitExecution,
  requestVisitChange,
} from "../ObraRpc";

export function useAppointmentCard(
  appointment: AppointmentRow,
  onError: (message: string) => void,
) {
  const [showRequestForm, setShowRequestForm] = useState(false);
  const queryClient = useQueryClient();
  const isPending = appointment.pedido_status === "PENDENTE";

  const invalidateAgenda = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["painel-obra", "appointments"] }),
      queryClient.invalidateQueries({ queryKey: ["painel-obra", "calendar"] }),
      queryClient.invalidateQueries({ queryKey: ["painel-obra", "agenda-summary"] }),
      queryClient.invalidateQueries({ queryKey: ["painel-obra", "pending-requests-count"] }),
      queryClient.invalidateQueries({ queryKey: ["painel-obra", "change-requests"] }),
    ]);
  };

  const executeMutation = useMutation({
    mutationFn: () =>
      recordVisitExecution(appointment.visita_id, recifeToday(), null),
    onSuccess: async () => {
      await Promise.all([
        invalidateAgenda(),
        queryClient.invalidateQueries({ queryKey: ["painel-obra", "works"] }),
        queryClient.invalidateQueries({ queryKey: ["painel-obra", "stage-counters"] }),
      ]);
    },
    onError: (cause) => onError(getErrorMessage(cause)),
  });

  const cancelRequestMutation = useMutation({
    mutationFn: (requestId: string) => cancelVisitChangeRequest(requestId),
    onSuccess: invalidateAgenda,
    onError: (cause) => onError(getErrorMessage(cause)),
  });

  const requestChangeMutation = useMutation({
    mutationFn: ({
      type,
      newStart,
      reason,
    }: {
      type: "REMARCAR" | "CANCELAR";
      newStart: string;
      reason: string;
    }) =>
      requestVisitChange(
        appointment.visita_id,
        type,
        reason,
        type === "REMARCAR" ? toRecifeIso(newStart) : null,
      ),
    onSuccess: async () => {
      await invalidateAgenda();
      setShowRequestForm(false);
    },
    onError: (cause) => onError(getErrorMessage(cause)),
  });

  const busy =
    executeMutation.isPending ||
    cancelRequestMutation.isPending ||
    requestChangeMutation.isPending;

  return {
    showRequestForm,
    setShowRequestForm,
    isPending,
    busy,
    recordExecution: () => executeMutation.mutate(),
    cancelRequest: () => {
      if (appointment.pedido_id) {
        cancelRequestMutation.mutate(appointment.pedido_id);
      }
    },
    submitChangeRequest: (payload: {
      type: "REMARCAR" | "CANCELAR";
      newStart: string;
      reason: string;
    }) => requestChangeMutation.mutate(payload),
  };
}
