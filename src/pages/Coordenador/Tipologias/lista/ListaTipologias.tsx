import { Plus } from 'lucide-react';
import { useTipologiasContext } from '../context/TipologiasContext';

export function ListaTipologias() {
  const state = useTipologiasContext();

  return (
    <aside className="bg-white rounded-3xl shadow-sm border border-slate-100 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900">Tipologias</h3>
        <button
          type="button"
          onClick={state.toggleCriandoNova}
          className="inline-flex items-center gap-1 rounded-full bg-[#0052cc] px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Novo
        </button>
      </div>

      {state.criandoNova && (
        <form
          onSubmit={state.handleCriarNova}
          className="rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-2"
        >
          <label className="block text-xs font-semibold text-slate-700">
            Nome da nova tipologia
          </label>
          <input
            type="text"
            autoFocus
            value={state.nomeNovaTipologia}
            onChange={(event) => state.editarNomeNovaTipologia(event.target.value)}
            placeholder="Ex.: Janela de correr"
            disabled={state.ocupada}
            className="h-9 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
          />
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={state.cancelarCriacao}
              className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={state.ocupada}
              className="rounded-lg bg-[#0052cc] px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Criar
            </button>
          </div>
        </form>
      )}

      <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={state.mostrarInativas}
          onChange={(event) => state.alterarMostrarInativas(event.target.checked)}
          className="h-3.5 w-3.5 rounded border-slate-300 text-[#0052cc]"
        />
        Mostrar inativas
      </label>

      <div className="space-y-1.5">
        {state.tipologias.map((tipologia) => {
          const status = state.getStatusTipologia(tipologia);
          return (
            <button
              key={tipologia.id}
              type="button"
              onClick={() => state.selecionarTipologia(tipologia.id)}
              className={`w-full text-left rounded-2xl border p-3 transition-colors ${
                tipologia.id === state.idEfetivo
                  ? 'border-[#0052cc] bg-blue-50/70'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <b className="block text-sm text-slate-900">{tipologia.nome}</b>
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${status.className}`}
                >
                  {status.label}
                </span>
                <span className="text-[11px] text-slate-500">
                  {tipologia.n_campos > 0
                    ? `${tipologia.versao_publicada ? `v${tipologia.versao_publicada} · ` : ''}${tipologia.n_campos} campos`
                    : 'usa o formulário padrão'}
                </span>
              </div>
            </button>
          );
        })}

        {!state.tipologias.length && (
          <p className="text-xs text-slate-500 py-4 text-center">
            {state.tipologiasLoading
              ? 'Carregando tipologias...'
              : 'Nenhuma tipologia cadastrada ainda. Clique em "+ Novo" para criar.'}
          </p>
        )}
      </div>

      <p className="text-[11px] text-slate-500 leading-relaxed pt-1 border-t border-slate-100">
        O Hetmo não informa a tipologia do item (a descrição pode dizer &quot;janela&quot; para uma
        porta e vice-versa): quem define é você, na etapa de Medição, ou o medidor. Tipologia sem
        formulário usa o <b>padrão</b>: L, H, película (se tem vidro), fotos e observações.
      </p>
    </aside>
  );
}
