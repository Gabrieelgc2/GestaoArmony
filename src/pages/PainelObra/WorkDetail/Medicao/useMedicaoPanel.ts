import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/utils/obra/obra";
import {
  cancelVisit,
  concluirEtapaMedicao,
  definirMedicaoGarantida,
  desfazerMedicaoGarantida,
  rescheduleVisit,
  setVisitParticipants,
  agendarVisitaMedicao,
} from "../../ObraRpc";

export function useMedicaoPanel(
  workId: number,
  onError: (message: string) => void,
) {
  const queryClient = useQueryClient();

  const invalidateWorkData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["painel-obra", "work", workId] }),
      queryClient.invalidateQueries({ queryKey: ["medicao", "itens", workId] }),
    ]);
  };

  const garantidaMutation = useMutation({
    mutationFn: ({ data, justificativa }: { data: string; justificativa: string }) =>
      definirMedicaoGarantida(workId, data, justificativa),
    onSuccess: invalidateWorkData,
  });

  const desfazerGarantidaMutation = useMutation({
    mutationFn: () => desfazerMedicaoGarantida(workId),
    onSuccess: invalidateWorkData,
  });

  const concluirMutation = useMutation({
    mutationFn: () => concluirEtapaMedicao(workId),
    onSuccess: invalidateWorkData,
  });

  const agendarMutation = useMutation({
    mutationFn: ({
      inicio,
      participantes,
      observacao,
    }: {
      inicio: string;
      participantes: string[];
      observacao: string | null;
    }) =>
      agendarVisitaMedicao({
        workId,
        inicio,
        participantes,
        observacao,
      }),
    onSuccess: invalidateWorkData,
  });

  const remarcarMutation = useMutation({
    mutationFn: async ({
      visita,
      inicio,
      participantes,
      motivo,
    }: {
      visita: string;
      inicio: string;
      participantes: string[];
      motivo: string;
    }) => {
      await rescheduleVisit(visita, inicio, motivo);
      await setVisitParticipants(visita, participantes);
    },
    onSuccess: invalidateWorkData,
  });

  const cancelarMutation = useMutation({
    mutationFn: ({ visita, motivo }: { visita: string; motivo: string }) =>
      cancelVisit(visita, motivo),
    onSuccess: invalidateWorkData,
  });

  const updateParticipantsMutation = useMutation({
    mutationFn: ({
      visita,
      participantes,
    }: {
      visita: string;
      participantes: string[];
    }) => setVisitParticipants(visita, participantes),
    onSuccess: invalidateWorkData,
  });

  async function handleConfirmGarantida(
    data: string,
    justificativa: string,
  ): Promise<boolean> {
    try {
      await garantidaMutation.mutateAsync({
        data,
        justificativa: justificativa.trim(),
      });
      return true;
    } catch (error) {
      onError(getErrorMessage(error));
      return false;
    }
  }

  async function handleDesfazerGarantida(): Promise<boolean> {
    try {
      await desfazerGarantidaMutation.mutateAsync();
      return true;
    } catch (error) {
      onError(getErrorMessage(error));
      return false;
    }
  }

  async function handleConcluir(): Promise<boolean> {
    try {
      await concluirMutation.mutateAsync();
      return true;
    } catch (error) {
      onError(getErrorMessage(error));
      return false;
    }
  }

  async function handleAgendar(
    inicio: string,
    participantes: string[],
    observacao: string,
  ): Promise<boolean> {
    try {
      await agendarMutation.mutateAsync({
        inicio,
        participantes,
        observacao: observacao.trim() || null,
      });
      return true;
    } catch (error) {
      onError(getErrorMessage(error));
      return false;
    }
  }

  async function handleRemarcar(
    visita: string,
    inicio: string,
    participantes: string[],
    motivo: string,
  ): Promise<boolean> {
    try {
      await remarcarMutation.mutateAsync({
        visita,
        inicio,
        participantes,
        motivo,
      });
      return true;
    } catch (error) {
      onError(getErrorMessage(error));
      return false;
    }
  }

  async function handleCancelar(visita: string, motivo: string): Promise<boolean> {
    try {
      await cancelarMutation.mutateAsync({ visita, motivo });
      return true;
    } catch (error) {
      onError(getErrorMessage(error));
      return false;
    }
  }

  async function handleUpdateParticipants(
    visita: string,
    participantes: string[],
  ): Promise<boolean> {
    try {
      await updateParticipantsMutation.mutateAsync({ visita, participantes });
      return true;
    } catch (error) {
      onError(getErrorMessage(error));
      return false;
    }
  }

  const busy =
    garantidaMutation.isPending ||
    desfazerGarantidaMutation.isPending ||
    concluirMutation.isPending ||
    agendarMutation.isPending ||
    remarcarMutation.isPending ||
    cancelarMutation.isPending ||
    updateParticipantsMutation.isPending;

  return {
    busy,
    invalidateWorkData,
    handleConfirmGarantida,
    handleDesfazerGarantida,
    handleConcluir,
    handleAgendar,
    handleRemarcar,
    handleCancelar,
    handleUpdateParticipants,
  };
}
