import { useTipologiasContext } from '../context/TipologiasContext';

export function CabecalhoEditorTipologia() {
  const state = useTipologiasContext();
  const tipologia = state.tipologiaAtual;
  if (!tipologia) return null;

  const status = state.getStatusTipologia(tipologia);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Nome da tipologia
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={state.nomeEdicao}
            onChange={(event) => state.editarNomeTipologia(event.target.value)}
            disabled={state.ocupada}
            className="h-9 flex-1 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
          />
          {state.nomeEdicao.trim() !== tipologia.nome && (
            <button
              type="button"
              disabled={state.ocupada || !state.nomeEdicao.trim()}
              onClick={state.salvarNomeEdicao}
              className="rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Renomear
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block text-xs font-bold text-slate-700 mb-1">Formulário</span>
          <div className="flex items-center gap-2">
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${status.className}`}
            >
              {state.alteradoLocalmente ? 'Alterações não salvas' : status.label}
            </span>
            {tipologia.versao_publicada !== null && (
              <span className="text-xs text-slate-500">
                versão {tipologia.versao_publicada}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={state.ocupada}
          onClick={state.alternarAtiva}
          className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          {tipologia.ativa ? 'Inativar' : 'Ativar'}
        </button>
      </div>
    </div>
  );
}
