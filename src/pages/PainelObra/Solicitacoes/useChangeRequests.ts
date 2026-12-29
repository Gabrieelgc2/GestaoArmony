import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/utils/obra/obra";
import { decideVisitChangeRequest } from "../ObraRpc";

export function useChangeRequests() {
  const [error, setError] = useState("");
  const [denying, setDenying] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const queryClient = useQueryClient();

  const decideMutation = useMutation({
    mutationFn: ({
      requestId,
      approve,
      decisionReason,
    }: {
      requestId: string;
      approve: boolean;
      decisionReason: string | null;
    }) => decideVisitChangeRequest(requestId, approve, decisionReason),
    onSuccess: async () => {
      setError("");
      setDenying(null);
      setReason("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["painel-obra", "change-requests"] }),
        queryClient.invalidateQueries({ queryKey: ["painel-obra", "pending-requests-count"] }),
        queryClient.invalidateQueries({ queryKey: ["painel-obra", "appointments"] }),
        queryClient.invalidateQueries({ queryKey: ["painel-obra", "calendar"] }),
        queryClient.invalidateQueries({ queryKey: ["painel-obra", "agenda-summary"] }),
      ]);
    },
    onError: (cause) => {
      setError(getErrorMessage(cause));
    },
  });

  function toggleDeny(requestId: string) {
    setDenying((current) => (current === requestId ? null : requestId));
    setReason("");
  }

  function approveRequest(requestId: string) {
    decideMutation.mutate({
      requestId,
      approve: true,
      decisionReason: null,
    });
  }

  function confirmDeny(requestId: string) {
    const trimmed = reason.trim();
    if (!trimmed) return;
    decideMutation.mutate({
      requestId,
      approve: false,
      decisionReason: trimmed,
    });
  }

  const busyRequestId = decideMutation.isPending
    ? decideMutation.variables?.requestId
    : undefined;

  return {
    error,
    denying,
    reason,
    setReason,
    isPending: decideMutation.isPending,
    busyRequestId,
    toggleDeny,
    approveRequest,
    confirmDeny,
  };
}
