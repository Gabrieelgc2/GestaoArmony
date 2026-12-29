import {
  TIPOS_CAMPO_LABEL,
  type CampoTipo,
} from '@/types/coordenador.types';
import { useModalCampoContext } from './context/ModalCampoContext';

export function DadosCampo() {
  const state = useModalCampoContext();

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Pergunta (como o medidor lê) <span className="text-blue-600">*</span>
          </label>
          <input
            type="text"
            value={state.rotulo}
            onChange={(event) => state.handleRotuloChange(event.target.value)}
            placeholder="Ex.: Tem persiana integrada?"
            disabled={state.pending}
            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Código{' '}
            <span className="text-slate-400 font-normal">
              ({state.isNovo ? 'a-z, 0-9 e _' : 'não muda'})
            </span>
          </label>
          <input
            type="text"
            value={state.codigo}
            disabled={!state.isNovo || state.pending}
            onChange={(event) => state.handleCodigoChange(event.target.value)}
            placeholder="ex.: persiana_integrada"
            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-[#0052cc] disabled:bg-slate-100 disabled:text-slate-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Tipo de resposta
          </label>
          <select
            value={state.tipo}
            disabled={state.tipoBloqueado || state.pending}
            onChange={(event) => state.setTipo(event.target.value as CampoTipo)}
            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0052cc] disabled:bg-slate-100 disabled:text-slate-500"
          >
            {(Object.keys(TIPOS_CAMPO_LABEL) as CampoTipo[]).map((key) => (
              <option key={key} value={key}>
                {TIPOS_CAMPO_LABEL[key]}
              </option>
            ))}
          </select>
          {state.tipoBloqueado && (
            <p className="text-[11px] text-slate-500 mt-1">
              Não é possível trocar o tipo de um campo já usado em formulário.
            </p>
          )}
        </div>
      </div>

      {state.tipo === 'sel' && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Opções (uma por linha) <span className="text-blue-600">*</span>
          </label>
          <textarea
            rows={4}
            value={state.opcoesTexto}
            onChange={(event) => state.setOpcoesTexto(event.target.value)}
            disabled={state.pending}
            placeholder={'Opção 1\nOpção 2'}
            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
          />
        </div>
      )}

      {(state.tipo === 'int' || state.tipo === 'dec') && (
        <div className="max-w-44">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Unidade</label>
          <input
            type="text"
            value={state.unidade}
            onChange={(event) => state.setUnidade(event.target.value)}
            disabled={state.pending}
            placeholder="mm"
            className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
          />
        </div>
      )}
    </>
  );
}
