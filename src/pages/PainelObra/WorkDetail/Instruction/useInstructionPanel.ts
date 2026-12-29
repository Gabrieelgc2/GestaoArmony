import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/utils/obra/obra";
import { confirmAddress, confirmDeadline } from "../../ObraRpc";

export function useInstructionPanel(
  workId: number,
  onError: (message: string) => void,
) {
  const queryClient = useQueryClient();

  const invalidateWorkData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["painel-obra", "work", workId] }),
      queryClient.invalidateQueries({ queryKey: ["painel-obra", "works"] }),
      queryClient.invalidateQueries({ queryKey: ["painel-obra", "stage-counters"] }),
      queryClient.invalidateQueries({ queryKey: ["painel-obra", "agenda-summary"] }),
      queryClient.invalidateQueries({ queryKey: ["painel-obra", "calendar"] }),
      queryClient.invalidateQueries({ queryKey: ["painel-obra", "appointments"] }),
    ]);
  };

  const deadlineMutation = useMutation({
    mutationFn: (days: number) => confirmDeadline(workId, days),
    onSuccess: invalidateWorkData,
  });

  const addressMutation = useMutation({
    mutationFn: ({ address, note }: { address: string; note: string }) =>
      confirmAddress(workId, address, note),
    onSuccess: invalidateWorkData,
  });

  async function handleConfirmDeadline(days: number): Promise<boolean> {
    try {
      await deadlineMutation.mutateAsync(days);
      return true;
    } catch (error) {
      onError(getErrorMessage(error));
      return false;
    }
  }

  async function handleConfirmAddress(
    address: string,
    note: string,
  ): Promise<boolean> {
    try {
      await addressMutation.mutateAsync({ address, note: note || "" });
      return true;
    } catch (error) {
      onError(getErrorMessage(error));
      return false;
    }
  }

  const busy = deadlineMutation.isPending || addressMutation.isPending;

  return {
    busy,
    invalidateWorkData,
    handleConfirmDeadline,
    handleConfirmAddress,
  };
}
