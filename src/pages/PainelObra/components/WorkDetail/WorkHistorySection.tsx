import type { AccessStage, HistoryRow } from "@/types/obra";
import { formatWorkDate } from "../../../../utils/formatWorkDate";

export function WorkHistorySection({
  history,
  accessStages,
  selectedStage,
  onStageChange,
}: {
  history: HistoryRow[];
  accessStages: AccessStage[];
  selectedStage: string;
  onStageChange: (stage: string) => void;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold">Histórico da obra</h2>
        <label className="text-xs font-semibold text-slate-600">
          Filtrar etapa
          <select
            className="ml-2 h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
            value={selectedStage}
            onChange={(event) => onStageChange(event.target.value)}
          >
            <option value="">Todas as etapas</option>
            {accessStages.map((stage) => (
              <option key={stage.codigo} value={stage.codigo}>{stage.nome}</option>
            ))}
          </select>
        </label>
      </div>
      <ol className="space-y-3">
        {history.map((entry, index) => (
          <li key={`${entry.em}-${index}`} className="border-l-2 border-blue-200 pl-3">
            <p className="font-semibold">{entry.resumo}</p>
            <p className="text-xs text-slate-500">
              {entry.por_nome} · {formatWorkDate(entry.em)} · {entry.etapa_nome || "Visita"}
            </p>
            {entry.motivo && <p className="text-xs text-slate-500">Motivo: {entry.motivo}</p>}
          </li>
        ))}
        {!history.length && <li className="text-sm text-slate-500">Nenhum registro encontrado.</li>}
      </ol>
    </section>
  );
}
