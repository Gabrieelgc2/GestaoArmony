import { Plus } from 'lucide-react';
import type { SeModo } from '@/types/coordenador.types';
import { EditorCondicao } from './EditorCondicao';
import { useModalCampoContext } from './context/ModalCampoContext';

export function CondicoesCampo() {
  const state = useModalCampoContext();

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-800">Mostrar só se</span>
        <button
          type="button"
          onClick={state.adicionarCondicao}
          disabled={!state.fontes.length || state.pending}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-45"
        >
          <Plus className="w-3.5 h-3.5" />
          Adicionar condição
        </button>
      </div>

      {!state.condicoes.length ? (
        <p className="text-xs text-slate-500">Sem condição: o campo sempre aparece.</p>
      ) : (
        <div className="space-y-2">
          {state.condicoes.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span>O campo aparece quando</span>
              <select
                value={state.seModo}
                onChange={(event) => state.setSeModo(event.target.value as SeModo)}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold focus:outline-hidden"
              >
                <option value="todas">todas as condições valem</option>
                <option value="qualquer">qualquer uma das condições vale</option>
              </select>
            </div>
          )}

          {state.condicoes.map((condicao, indice) => (
            <EditorCondicao
              key={`${condicao.c}-${indice}`}
              condicao={condicao}
              indice={indice}
              fontes={state.fontes}
              todosCampos={state.todosCampos}
              disabled={state.pending}
              onChange={(patch, trocarFonte) =>
                state.atualizarCondicao(indice, patch, trocarFonte)
              }
              onRemove={() => state.removerCondicao(indice)}
            />
          ))}
        </div>
      )}

      {!state.isNovo && (state.campo?.n_tipologias ?? 0) > 0 && (
        <p className="text-[11px] text-amber-800 pt-1">
          Este campo é usado em 
          <b>{state.campo?.n_tipologias} formulário(s)
          </b>: a condição vale
          para todos, e eles voltam a precisar ser publicados.
        </p>
      )}
    </div>
  );
}
