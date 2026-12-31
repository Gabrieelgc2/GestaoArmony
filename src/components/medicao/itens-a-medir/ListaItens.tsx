import type { ItemMedir } from '@/types/medicao.types';

interface ListaItensProps {
  itens: ItemMedir[];
  loading: boolean;
  onSelecionar: (linha: number) => void;
}

export function ListaItens({ itens, loading, onSelecionar }: ListaItensProps) {
  if (loading) {
    return (
      <div className="py-10 text-center text-sm text-slate-500">
        Carregando itens a medir...
      </div>
    );
  }
  if (!itens.length) {
    return (
      <div className="py-10 text-center text-sm text-slate-500">
        Nenhum item encontrado nesta obra.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        Escolha um item para medir. Cada <b>unidade</b> é medida em separado
        (J1, J1.1, J1.2...) e você pode repetir as mesmas medidas em outras unidades.
      </div>
      {itens.map((item) => {
        const itemLabel = item.posicao || `#${item.ordem}`;
        const completo = item.n_medidas === item.quantidade && item.quantidade > 0;
        return (
          <div
            key={item.hetmo_linha}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="text-sm text-slate-900">
                <b>{itemLabel}</b>{item.descricao && ` · ${item.descricao}`}
              </div>
              <div className="text-xs text-slate-500">
                {item.modelo ? `${item.modelo} · ` : ''}
                {item.quantidade} {item.quantidade === 1 ? 'unidade' : 'unidades'}
                {item.folhas !== null
                  ? ` · ${item.folhas} ${item.folhas === 1 ? 'folha' : 'folhas'}`
                  : ''}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {item.tipologia_nome ? (
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${item.origem === 'COORDENACAO' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                    {item.tipologia_nome}
                    {item.origem === 'COORDENACAO' ? ' · definida pela coordenação' : ''}
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                    Informe a tipologia ao medir
                  </span>
                )}
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${completo ? 'bg-emerald-100 text-emerald-700' : item.n_medidas > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                  {completo ? 'Medido' : item.n_medidas > 0 ? `${item.n_medidas} de ${item.quantidade} medidas` : 'A medir'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelecionar(item.hetmo_linha)}
              className="h-9 rounded-full bg-[#0052cc] px-4 text-sm font-semibold text-white hover:bg-[#0044ad]"
            >
              {item.n_medidas > 0 ? 'Continuar' : 'Medir'}
            </button>
          </div>
        );
      })}
    </div>
  );
}
