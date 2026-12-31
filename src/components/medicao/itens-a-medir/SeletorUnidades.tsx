import type { ItemMedir, UnidadeMedirResumo } from '@/types/medicao.types';

interface SeletorUnidadesProps {
  item: ItemMedir;
  unidadeAtual?: UnidadeMedirResumo;
  onSelecionar: (indice: number) => void;
}

export function SeletorUnidades({ item, unidadeAtual, onSelecionar }: SeletorUnidadesProps) {
  return (
    <div>
      <h4 className="mb-1.5 text-sm font-bold text-slate-900">
        Unidades{' '}
        <span className="font-normal text-slate-500">
          ({item.n_medidas} de {item.quantidade} medidas)
        </span>
      </h4>
      <div className="flex flex-wrap gap-1.5">
        {item.unidades.map((u) => (
          <button
            key={u.codigo}
            type="button"
            onClick={() => onSelecionar(u.indice)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${u.indice === unidadeAtual?.indice ? 'border-[#0052cc] bg-blue-50 text-[#0052cc]' : u.medida ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white text-slate-700'}`}
          >
            {u.codigo}{u.medida ? ' ✓' : ''}
          </button>
        ))}
      </div>
    </div>
  );
}
