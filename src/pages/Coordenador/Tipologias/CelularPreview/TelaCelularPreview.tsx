import type {
  CampoFormulario,
  CampoMedicao,
  DefinicaoCampoFormulario,
  TipologiaMedicao,
} from '@/types/coordenador.types';
import {
  campoVisivel,
  getDefinicaoCampo,
  type SimulacaoContext,
} from '../../condicoes';
import { CampoPreview } from './CampoPreview';

interface TelaCelularPreviewProps {
  folhas: number;
  associada: boolean;
  tipologiaAtualNome: string;
  tipologiaEscolhidaId: string;
  tipologias: TipologiaMedicao[];
  camposExibidos: CampoFormulario[];
  definicoesExibidas: Record<string, DefinicaoCampoFormulario>;
  camposCatalogo: CampoMedicao[];
  contexto: SimulacaoContext;
  respostas: Record<string, string>;
  fotos: number;
  onTipologiaChange: (id: string) => void;
  onRespostaChange: (codigo: string, valor: string) => void;
  onFoto: () => void;
  onNotify?: (message: string) => void;
}

export function TelaCelularPreview({
  folhas,
  associada,
  tipologiaAtualNome,
  tipologiaEscolhidaId,
  tipologias,
  camposExibidos,
  definicoesExibidas,
  camposCatalogo,
  contexto,
  respostas,
  fotos,
  onTipologiaChange,
  onRespostaChange,
  onFoto,
  onNotify,
}: TelaCelularPreviewProps) {
  const nomeExibido = associada
    ? tipologiaAtualNome
    : tipologias.find((tipologia) => String(tipologia.id) === tipologiaEscolhidaId)?.nome ?? '';
  const deveMostrarPerguntas = associada || Boolean(tipologiaEscolhidaId);
  let ocultos = 0;

  return (
    <div className="bg-slate-900 rounded-[28px] p-2.5">
      <div className="bg-slate-100 rounded-[20px] p-3 max-h-[620px] overflow-y-auto space-y-2">
        <div>
          <div className="font-extrabold text-sm text-slate-900">Item 3 · J3</div>
          <div className="text-[11px] text-slate-500">
            Obra exemplo · {folhas} {folhas === 1 ? 'folha' : 'folhas'} · unidade 1 de 1
          </div>
        </div>

        {associada ? (
          <div className="bg-white rounded-xl p-2.5 shadow-2xs">
            <div className="text-xs font-bold text-slate-900 mb-1">Tipologia</div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-800">
              {tipologiaAtualNome}
            </span>
            <p className="text-[11px] text-slate-500 mt-1">
              Definida pela coordenação: não pode ser alterada.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl p-2.5 shadow-2xs">
            <label className="block text-xs font-bold text-slate-900 mb-1">
              Qual é a tipologia deste item? <span className="text-rose-500">*</span>
            </label>
            <select
              value={tipologiaEscolhidaId}
              onChange={(event) => onTipologiaChange(event.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-[#0052cc]"
            >
              <option value="">Selecione…</option>
              {tipologias
                .filter((tipologia) => tipologia.ativa)
                .map((tipologia) => (
                  <option key={tipologia.id} value={tipologia.id}>
                    {tipologia.nome}
                  </option>
                ))}
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              A coordenação não associou a tipologia: você informa. A descrição do Hetmo pode
              estar errada.
            </p>
          </div>
        )}

        {!deveMostrarPerguntas ? (
          <p className="text-xs text-slate-500 text-center py-3">
            Escolha a tipologia para abrir o formulário.
          </p>
        ) : (
          <>
            {!associada && nomeExibido && (
              <div className="text-[11px] text-slate-500 px-1">
                Exibindo prévia com os campos atuais ({nomeExibido})
              </div>
            )}

            {camposExibidos.map((item) => {
              const definicao = getDefinicaoCampo(
                item.c,
                camposCatalogo,
                definicoesExibidas,
              );
              if (!definicao) return null;
              if (
                !campoVisivel(
                  item,
                  camposExibidos,
                  camposCatalogo,
                  definicoesExibidas,
                  contexto,
                )
              ) {
                ocultos++;
                return null;
              }

              const valor =
                respostas[item.c] !== undefined ? respostas[item.c] : item.padrao;
              return (
                <CampoPreview
                  key={item.c}
                  item={item}
                  definicao={definicao}
                  valor={valor}
                  folhas={folhas}
                  fotos={fotos}
                  onChange={onRespostaChange}
                  onTakePhoto={onFoto}
                />
              );
            })}

            {ocultos > 0 && (
              <p className="text-[11px] text-slate-500 text-center py-1">
                {ocultos} pergunta(s) escondida(s) pelas condições
              </p>
            )}

            <button
              type="button"
              onClick={() => onNotify?.('Medição da unidade salva (exemplo).')}
              className="w-full rounded-full bg-[#0052cc] py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              Salvar medição da unidade
            </button>
          </>
        )}
      </div>
    </div>
  );
}
