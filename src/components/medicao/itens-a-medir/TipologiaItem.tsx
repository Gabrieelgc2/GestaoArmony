import type { TipologiaMedicao } from '@/types/coordenador.types';
import type { ItemMedir } from '@/types/medicao.types';

interface TipologiaItemProps {
  item: ItemMedir;
  tipologias: TipologiaMedicao[];
  podeTrocar: boolean;
  ocupado: boolean;
  onIndicar: (tipologiaId: string) => void;
}

export function TipologiaItem({ item, tipologias, podeTrocar, ocupado, onIndicar }: TipologiaItemProps) {
  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <label className="mb-1 block text-xs font-bold text-slate-700">
          Tipologia do item
        </label>
        {item.origem === 'COORDENACAO' ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
              {item.tipologia_nome}
            </span>
            <span className="text-xs text-slate-500">
              Definida pela coordenação técnica: não pode ser alterada.
            </span>
          </div>
        ) : !podeTrocar ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700">
              {item.tipologia_nome}
            </span>
            <span className="text-xs text-slate-500">
              Já há unidades medidas: a tipologia não muda mais.
            </span>
          </div>
        ) : (
          <select
            value={item.tipologia_id ?? ''}
            disabled={ocupado}
            onChange={(e) => e.target.value && onIndicar(e.target.value)}
            className="h-9 w-full max-w-xs rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-800 focus:border-[#0052cc] focus:outline-hidden"
          >
            <option value="">Selecione a tipologia…</option>
            {tipologias.map((tip) => (
              <option key={tip.id} value={tip.id}>{tip.nome}</option>
            ))}
          </select>
        )}
      </div>
    </>
  );
}
