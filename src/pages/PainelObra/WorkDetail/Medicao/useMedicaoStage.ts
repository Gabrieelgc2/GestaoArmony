import { useState } from "react";
import type { MedicaoDetail } from "@/types/obra";
import { toDateTimeInput } from "@/utils/DataConfig";

interface UseMedicaoStageOptions {
  onConfirmGarantida: (data: string, justificativa: string) => Promise<boolean>;
  onUpdateParticipants: (
    visita: string,
    participantes: string[],
  ) => Promise<boolean>;
  detail: MedicaoDetail;
}

export function useMedicaoStage({
  onConfirmGarantida,
  onUpdateParticipants,
  detail,
}: UseMedicaoStageOptions) {
  const [garantidaOpen, setGarantidaOpen] = useState(false);
  const [dataGarantida, setDataGarantida] = useState("");
  const [justificativa, setJustificativa] = useState("");
  const [inicio, setInicio] = useState(
    toDateTimeInput(detail.medicao_inicio ?? null),
  );
  const [search, setSearch] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [motivo, setMotivo] = useState("");

  function toggleGarantida() {
    setGarantidaOpen((open) => !open);
  }

  function cancelarGarantida() {
    setGarantidaOpen(false);
    setDataGarantida("");
    setJustificativa("");
  }

  async function confirmarGarantida() {
    if (!dataGarantida || !justificativa.trim()) return;
    const confirmado = await onConfirmGarantida(
      dataGarantida,
      justificativa.trim(),
    );
    if (confirmado) cancelarGarantida();
  }

  function toggleUser(userId: string, checked: boolean) {
    setSelectedUsers((current) =>
      checked ? [...current, userId] : current.filter((id) => id !== userId),
    );
  }

  function updateParticipants() {
    if (!detail.medicao_visita_id) return;
    void onUpdateParticipants(detail.medicao_visita_id, selectedUsers);
  }

  return {
    garantidaOpen,
    dataGarantida,
    justificativa,
    setDataGarantida,
    setJustificativa,
    toggleGarantida,
    cancelarGarantida,
    confirmarGarantida,
    inicio,
    setInicio,
    search,
    setSearch,
    selectedUsers,
    toggleUser,
    updateParticipants,
    motivo,
    setMotivo,
  };
}