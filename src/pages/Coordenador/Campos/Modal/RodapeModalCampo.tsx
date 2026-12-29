import { isCampoDeFabrica } from '../../condicoes';
import { useModalCampoContext } from './context/ModalCampoContext';

export function RodapeModalCampo() {
  const state = useModalCampoContext();
  const campo = state.campo;

  return (
    <footer className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
      {!state.isNovo && campo ? (
        <button
          type="button"
          disabled={state.pending || state.togglePending || state.bloqueiaInativar}
          title={
            isCampoDeFabrica(campo) && campo.ativo
              ? 'Campo de fábrica não pode ser inativado'
              : campo.n_tipologias > 0 && campo.ativo
                ? 'Retire este campo das tipologias antes de inativar'
                : undefined
          }
          onClick={state.handleToggleStatus}
          className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
        >
          {state.togglePending
            ? campo.ativo
              ? 'Inativando...'
              : 'Ativando...'
            : campo.ativo
              ? 'Inativar'
              : 'Ativar'}
        </button>
      ) : (
        <span />
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={state.onClose}
          disabled={state.pending || state.togglePending}
          className="px-5 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={state.pending || state.togglePending}
          className="px-6 py-2 bg-[#0052cc] hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm disabled:opacity-60 transition-colors"
        >
          {state.pending ? 'Salvando...' : 'Salvar campo'}
        </button>
      </div>
    </footer>
  );
}