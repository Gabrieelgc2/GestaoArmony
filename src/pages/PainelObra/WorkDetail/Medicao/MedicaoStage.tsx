import type { MedicaoDetail, PermissoesMedicao } from "@/types/obra";
import { GarantidaSection } from "./GarantidaSection";
import { PlanejamentoSection } from "./PlanejamentoSection";
import { StatusSection } from "./StatusSection";
import { useMedicaoStage } from "./useMedicaoStage";

interface MedicaoStageProps {
  workId: number;
  detail: MedicaoDetail;
  permissoes: PermissoesMedicao | null;
  canAct: boolean;
  busy: boolean;
  onConfirmGarantida: (data: string, justificativa: string) => Promise<boolean>;
  onDesfazerGarantida: () => Promise<boolean>;
  onConcluir: () => Promise<boolean>;
  onAgendar: (
    inicio: string,
    participantes: string[],
    observacao: string,
  ) => Promise<boolean>;
  onRemarcar: (
    visita: string,
    inicio: string,
    participantes: string[],
    motivo: string,
  ) => Promise<boolean>;
  onCancelar: (visita: string, motivo: string) => Promise<boolean>;
  onUpdateParticipants: (
    visita: string,
    participantes: string[],
  ) => Promise<boolean>;
}

export function MedicaoStage({
  workId,
  detail,
  permissoes,
  canAct,
  busy,
  onConfirmGarantida,
  onDesfazerGarantida,
  onConcluir,
  onAgendar,
  onRemarcar,
  onCancelar,
  onUpdateParticipants,
}: MedicaoStageProps) {
  const stage = useMedicaoStage({
    onConfirmGarantida,
    onUpdateParticipants,
    detail,
  });

  return (
    <div className="mt-3 space-y-4 border-t border-slate-100 pt-4">
      <PlanejamentoSection
        detail={detail}
        busy={busy}
        stage={stage}
        podePlanejar={Boolean(permissoes?.pode_planejar)}
        onAgendar={onAgendar}
        onRemarcar={onRemarcar}
        onCancelar={onCancelar}
      />
      <GarantidaSection
        detail={detail}
        permissoes={permissoes}
        canAct={canAct}
        busy={busy}
        garantidaOpen={stage.garantidaOpen}
        dataGarantida={stage.dataGarantida}
        justificativa={stage.justificativa}
        onToggleGarantida={stage.toggleGarantida}
        onDataChange={stage.setDataGarantida}
        onJustificativaChange={stage.setJustificativa}
        onCancelar={stage.cancelarGarantida}
        onConfirmar={() => void stage.confirmarGarantida()}
        onDesfazer={() => void onDesfazerGarantida()}
        onConcluir={() => void onConcluir()}
      />
      <StatusSection workId={workId} detail={detail} permissoes={permissoes} />
    </div>
  );
}
