import type { InstructionDetail, MedicaoDetail, PermissoesMedicao, WorkStage } from "@/types/obra";
import { labels, styles } from "@/utils/obra/obra";
import { InstructionPanel } from "./Instruction/main";
import { MedicaoPanel } from "./Medicao/main";

interface WorkStageDetailProps {
  workId: number;
  stage: WorkStage;
  instruction: InstructionDetail | null;
  medicao: MedicaoDetail | null;
  canActOnInstruction: boolean;
  canActOnMedicao: boolean;
  permissoesMedicao: PermissoesMedicao | null;
  onBack: () => void;
  onError: (message: string) => void;
}

export function WorkStageDetail({
  workId,
  stage,
  instruction,
  medicao,
  canActOnInstruction,
  canActOnMedicao,
  permissoesMedicao,
  onBack,
  onError,
}: WorkStageDetailProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <div>
        <button
          type="button"
          className="mb-2 text-sm font-semibold text-blue-700 hover:underline"
          onClick={onBack}
        >
          ← Voltar às etapas
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-bold">{stage.etapa_nome}</h2>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${styles[stage.situacao]}`}
          >
            {labels[stage.situacao]}
          </span>
        </div>
        {stage.etapa_codigo === "INSTRUCAO" ? (
          <span className="text-sm">
            Prazo, endereço e instrução podem ser alterados a qualquer momento, mesmo
            com a obra em outra etapa. Cada alteração fica no histórico.
          </span>
        ) : null}
      </div>
      {stage.parcial && (
        <p className="mt-2 text-sm text-slate-600">Parcial: {stage.parcial}</p>
      )}
      {stage.etapa_codigo === "INSTRUCAO" && instruction ? (
        <InstructionPanel
          key={`${workId}-${JSON.stringify(instruction)}`}
          workId={workId}
          detail={instruction}
          canAct={canActOnInstruction}
          onError={onError}
        />
      ) : stage.etapa_codigo === "MEDICAO" && medicao ? (
        <MedicaoPanel
          workId={workId}
          detail={medicao}
          permissoes={permissoesMedicao}
          canAct={canActOnMedicao}
          onError={onError}
        />
      ) : (
        <p className="mt-3 text-sm text-slate-500">
          Os detalhes desta etapa serão apresentados conforme forem disponibilizados.
        </p>
      )}
    </section>
  );
}
