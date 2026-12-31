import type { MedicaoDetail, PermissoesMedicao } from "@/types/obra";
import { MedicaoStage } from "./MedicaoStage";
import { useMedicaoPanel } from "./useMedicaoPanel";

interface MedicaoPanelProps {
  workId: number;
  detail: MedicaoDetail;
  permissoes: PermissoesMedicao | null;
  canAct: boolean;
  onError: (message: string) => void;
}

export function MedicaoPanel({
  workId,
  detail,
  permissoes,
  canAct,
  onError,
}: MedicaoPanelProps) {
  const {
    busy,
    handleConfirmGarantida,
    handleDesfazerGarantida,
    handleConcluir,
    handleAgendar,
    handleRemarcar,
    handleCancelar,
    handleUpdateParticipants,
  } = useMedicaoPanel(workId, onError);

  return (
    <MedicaoStage
      workId={workId}
      detail={detail}
      permissoes={permissoes}
      canAct={canAct}
      busy={busy}
      onConfirmGarantida={handleConfirmGarantida}
      onDesfazerGarantida={handleDesfazerGarantida}
      onConcluir={handleConcluir}
      onAgendar={handleAgendar}
      onRemarcar={handleRemarcar}
      onCancelar={handleCancelar}
      onUpdateParticipants={handleUpdateParticipants}
    />
  );
}
