import type {
  ItemCoordenacao,
  TipologiaMedicao,
} from '@/types/coordenador.types';

interface TabelaItensTipologiasProps {
  itens: ItemCoordenacao[];
  tipologias: TipologiaMedicao[];
  sugestoesPorLinha: Map<number, TipologiaMedicao | null>;
  selecionadas: number[];
  itensDestravados: ItemCoordenacao[];
  todosDestravadosSelecionados: boolean;
  ocupada: boolean;
  loading: boolean;
  onToggleTodos: () => void;
  onToggleItem: (linha: number) => void;
  onAssociarItem: (linha: number, tipologiaId: number | null) => void;
}

export function TabelaItensTipologias({
  itens,
  tipologias,
  sugestoesPorLinha,
  selecionadas,
  itensDestravados,
  todosDestravadosSelecionados,
  ocupada,
  loading,
  onToggleTodos,
  onToggleItem,
  onAssociarItem,
}: TabelaItensTipologiasProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
            <th className="py-3 px-3 w-10">
              <input
                type="checkbox"
                aria-label="Selecionar todos os itens disponíveis"
                checked={todosDestravadosSelecionados}
                onChange={onToggleTodos}
                disabled={ocupada || itensDestravados.length === 0}
                className="h-4 w-4 rounded border-slate-300 text-[#0052cc]"
              />
            </th>
            <th className="py-3 px-3">Item</th>
            <th className="py-3 px-3">Descrição (Hetmo)</th>
            <th className="py-3 px-3 text-center">UDS</th>
            <th className="py-3 px-3">Sugestão</th>
            <th className="py-3 px-3 min-w-52">Tipologia</th>
            <th className="py-3 px-3">Situação</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {itens.map((item) => {
            const sugestao = sugestoesPorLinha.get(item.hetmo_linha);
            const selecionado = selecionadas.includes(item.hetmo_linha);
            const itemLabel = item.posicao || `#${item.ordem}`;

            return (
              <tr key={item.hetmo_linha} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-3 px-3">
                  <input
                    type="checkbox"
                    aria-label={`Selecionar item ${itemLabel}`}
                    checked={selecionado}
                    disabled={item.travada || ocupada}
                    onChange={() => onToggleItem(item.hetmo_linha)}
                    className="h-4 w-4 rounded border-slate-300 text-[#0052cc] disabled:opacity-40"
                  />
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  <b className="text-slate-900">{itemLabel}</b>
                  {item.modelo && <div className="text-xs text-slate-500">{item.modelo}</div>}
                </td>
                <td className="py-3 px-3 text-xs text-slate-700">
                  {item.descricao || '—'}
                  {(item.folhas !== null || item.tem_vidro !== null) && (
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {item.folhas !== null &&
                        `${item.folhas} ${item.folhas === 1 ? 'folha' : 'folhas'}`}
                      {item.folhas !== null && item.tem_vidro !== null && ' · '}
                      {item.tem_vidro !== null && (item.tem_vidro ? 'com vidro' : 'sem vidro')}
                    </div>
                  )}
                </td>
                <td className="py-3 px-3 text-center text-xs font-semibold text-slate-700">
                  {item.quantidade}
                </td>
                <td className="py-3 px-3">
                  {sugestao ? (
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 whitespace-nowrap">
                      {sugestao.nome}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">sem sugestão</span>
                  )}
                </td>
                <td className="py-3 px-3">
                  {item.travada ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <b className="text-xs text-slate-900">{item.tipologia_nome || '—'}</b>
                      <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700">
                        travada: já medida
                      </span>
                    </div>
                  ) : (
                    <div>
                      <select
                        aria-label={`Tipologia do item ${itemLabel}`}
                        value={item.tipologia_id ?? ''}
                        disabled={ocupada}
                        onChange={(event) =>
                          onAssociarItem(
                            item.hetmo_linha,
                            event.target.value ? Number(event.target.value) : null,
                          )
                        }
                        className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
                      >
                        <option value="">— sem associação —</option>
                        {tipologias.map((tipologia) => (
                          <option key={tipologia.id} value={tipologia.id}>
                            {tipologia.nome}
                          </option>
                        ))}
                      </select>
                      {item.tipologia_id !== null && item.origem === 'MEDIDOR' && (
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          indicada pelo medidor
                        </div>
                      )}
                    </div>
                  )}
                </td>
                <td className="py-3 px-3 whitespace-nowrap text-xs">
                  {item.travada ? (
                    <span className="font-semibold text-emerald-700">já medida</span>
                  ) : (
                    <span className="text-slate-400">a medir</span>
                  )}
                </td>
              </tr>
            );
          })}

          {!itens.length && (
            <tr>
              <td colSpan={7} className="py-8 px-4 text-center text-sm text-slate-500">
                {loading
                  ? 'Carregando itens da obra...'
                  : 'Nenhum item encontrado nesta obra.'}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
