import { useTipologiasContext } from '../context/TipologiasContext';

export function FormularioVazio() {
  const state = useTipologiasContext();

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        Esta tipologia ainda não tem formulário. Enquanto isso o medidor responde o <b>padrão</b>{' '}
        (L, H, película se tem vidro, fotos e observações). Monte o formulário quando a fábrica
        definir as perguntas.
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={state.ocupada}
          onClick={state.iniciarComPadrao}
          className="rounded-full bg-[#0052cc] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          Montar o formulário
        </button>

        {state.outrasTipologias.length > 0 && (
          <>
            <select
              value={state.origemCopia}
              onChange={(event) => state.alterarOrigemCopia(event.target.value)}
              className="h-9 max-w-60 rounded-xl border border-slate-200 bg-white px-2.5 text-xs focus:outline-hidden"
            >
              <option value="">Copiar os campos de outra tipologia…</option>
              {state.outrasTipologias.map((tipologia) => (
                <option key={tipologia.id} value={tipologia.id}>
                  {tipologia.nome}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!state.origemCopia || state.ocupada}
              onClick={state.copiarFormulario}
              className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45"
            >
              Copiar
            </button>
          </>
        )}
      </div>
    </div>
  );
}
