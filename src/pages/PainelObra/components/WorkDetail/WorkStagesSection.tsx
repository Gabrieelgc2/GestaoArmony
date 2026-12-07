import type { WorkStage } from "@/types/obra";
import { labels, styles } from "@/utils/obra/obra";

export function WorkStagesSection({
  stages,
  onViewDetail,
}: {
  stages: WorkStage[];
  onViewDetail: (stage: WorkStage) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stages.map((stage) => (
        <section key={stage.etapa_codigo} className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-bold min-w-0">{stage.etapa_nome}</h2>
            <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${styles[stage.situacao]}`}>
              {labels[stage.situacao]}
            </span>
          </div>
          {stage.parcial && <p className="mt-2 text-sm text-slate-600">Parcial: {stage.parcial}</p>}
          <button
            type="button"
            className="mt-3 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white"
            onClick={() => onViewDetail(stage)}
          >
            Ver detalhe
          </button>
        </section>
      ))}
      {!stages.length && (
        <p className="rounded-xl bg-white p-5 text-sm text-slate-500">
          Nenhuma etapa disponível para esta obra.
        </p>
      )}
    </div>
  );
}
