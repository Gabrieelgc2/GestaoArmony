import type { UnidadeMedirResumo } from '@/types/medicao.types';

interface RepetirMedidasProps {
  unidadeCodigo: string;
  outrasUnidades: UnidadeMedirResumo[];
  selecionadas: number[];
  ocupado: boolean;
  onToggle: (indice: number) => void;
  onSelecionarTodas: () => void;
  onRepetir: () => void;
}

export function RepetirMedidas({
  unidadeCodigo,
  outrasUnidades,
  selecionadas,
  ocupado,
  onToggle,
  onSelecionarTodas,
  onRepetir,
}: RepetirMedidasProps) {
  if (!outrasUnidades.length) return null;
  return (
    <div className="rounded-xl border border-dashed border-blue-300 bg-blue-50/50 p-3">
      <b className="text-xs text-slate-900">Repetir estas medidas em outras unidades</b>
      <p className="mt-0.5 text-xs text-slate-600">
        Copia as respostas de {unidadeCodigo} para as marcadas.
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {outrasUnidades.map((u) => (
          <label key={u.codigo} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-800">
            <input
              type="checkbox"
              checked={selecionadas.includes(u.indice)}
              onChange={() => onToggle(u.indice)}
              className="h-4 w-4 rounded border-slate-300 text-[#0052cc]"
            />
            {u.codigo}{u.medida && <span className="text-slate-400">(medida)</span>}
          </label>
        ))}
        <button
          type="button"
          onClick={onSelecionarTodas}
          className="h-7 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Todas as outras
        </button>
        <button
          type="button"
          disabled={selecionadas.length === 0 || ocupado}
          onClick={onRepetir}
          className="h-7 rounded-full bg-[#0052cc] px-3 text-xs font-semibold text-white hover:bg-[#0044ad] disabled:opacity-45"
        >
          Aplicar a {selecionadas.length} unidade(s)
        </button>
      </div>
    </div>
  );
}