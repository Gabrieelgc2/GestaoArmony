import { CabecalhoEditorTipologia } from './CabecalhoEditorTipologia';
import { FormularioCampos } from './FormularioCampos';
import { FormularioVazio } from './FormularioVazio';
import { useTipologiasContext } from '../context/TipologiasContext';

export function EditorTipologia() {
  const state = useTipologiasContext();
  const tipologia = state.tipologiaAtual;

  return (
    <section className="bg-white rounded-3xl shadow-sm border border-slate-100 p-5 space-y-4 min-w-0">
      {state.erroExibido && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
        >
          {state.erroExibido}
        </p>
      )}

      {!tipologia ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Selecione ou crie uma tipologia à esquerda para editar o formulário.
        </div>
      ) : state.formularioLoading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Carregando formulário...
        </div>
      ) : (
        <>
          <CabecalhoEditorTipologia />
          {state.camposRascunho.length === 0 ? (
            <FormularioVazio />
          ) : (
            <FormularioCampos />
          )}
        </>
      )}
    </section>
  );
}
