import { LinhaCampoFormulario } from './LinhaCampoFormulario';
import { useTipologiasContext } from '../context/TipologiasContext';

export function FormularioCampos() {
  const state = useTipologiasContext();

  return (
    <>
      <div className="pt-1">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Campos, na ordem em que aparecem
        </h4>
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <th className="py-2.5 px-3">Campo</th>
                <th className="py-2.5 px-3 text-center">Obrig.</th>
                <th className="py-2.5 px-3">Padrão</th>
                <th className="py-2.5 px-3 text-right">Ordem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.camposRascunho.map((item, indice) => (
                <LinhaCampoFormulario key={item.c} item={item} indice={indice} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <select
          aria-label="Adicionar campo ao formulário"
          value={state.campoParaAdicionar}
          onChange={(event) => state.alterarCampoParaAdicionar(event.target.value)}
          className="h-9 max-w-xs rounded-xl border border-slate-200 bg-white px-2.5 text-xs focus:outline-hidden"
        >
          <option value="">+ Adicionar campo ao formulário…</option>
          {state.camposLivres.map((campo) => (
            <option key={campo.codigo} value={campo.codigo}>
              {campo.rotulo}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={!state.campoParaAdicionar || state.ocupada}
          onClick={state.adicionarCampo}
          className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45"
        >
          Adicionar campo
        </button>
        <div className="flex-1" />
        <button
          type="button"
          disabled={!state.alteradoLocalmente || state.ocupada}
          onClick={state.salvarFormulario}
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45"
        >
          {state.salvandoFormulario ? 'Salvando...' : 'Salvar rascunho'}
        </button>
        <button
          type="button"
          disabled={!state.podePublicar || state.ocupada}
          onClick={state.publicar}
          className="rounded-full bg-[#0052cc] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-45 shadow-sm transition-colors"
        >
          {state.publicando ? 'Publicando...' : 'Publicar nova versão'}
        </button>
      </div>

      {state.outrasTipologias.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={state.origemCopia}
            onChange={(event) => state.alterarOrigemCopia(event.target.value)}
            className="h-9 max-w-64 rounded-xl border border-slate-200 bg-white px-2.5 text-xs focus:outline-hidden"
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
        </div>
      )}

      <p className="text-[11px] text-slate-500 leading-relaxed">
        A condição de cada campo (&quot;só se...&quot;) é definida na aba <b>Campos</b> e vale em
        todos os formulários. Aqui você escolhe os campos, a ordem, se é obrigatório e o valor
        padrão. Alterações ficam em rascunho até você publicar; medições já feitas continuam na
        versão em que foram feitas.
      </p>
    </>
  );
}
