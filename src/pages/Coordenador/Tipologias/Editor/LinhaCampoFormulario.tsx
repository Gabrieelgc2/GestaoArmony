import { ArrowDown, ArrowUp, X } from 'lucide-react';
import {
  TIPOS_CAMPO_LABEL,
  type CampoFormulario,
} from '@/types/coordenador.types';
import {
  getDefinicaoCampo,
  getOpcoesCampo,
  getRotuloCurto,
  isDadoHetmo,
  resumoCondicoes,
} from '../../condicoes';
import { useTipologiasContext } from '../context/TipologiasContext';

interface LinhaCampoFormularioProps {
  item: CampoFormulario;
  indice: number;
}

export function LinhaCampoFormulario({
  item,
  indice,
}: LinhaCampoFormularioProps) {
  const state = useTipologiasContext();
  const definicao = getDefinicaoCampo(
    item.c,
    state.camposCatalogo,
    state.definicoesAtuais,
  );
  const ehOpcoes =
    definicao?.tipo === 'sel' ||
    definicao?.tipo === 'bool' ||
    definicao?.tipo === 'folha';
  const opcoes = definicao
    ? getOpcoesCampo(definicao.tipo, definicao.opcoes, 4)
    : [];
  const rotulo = definicao?.rotulo ?? item.c;

  return (
    <tr className="align-top hover:bg-slate-50/50">
      <td className="py-2.5 px-3 text-xs">
        <b className="text-slate-900">{rotulo}</b>
        <div className="text-[11px] text-slate-500">
          {definicao ? TIPOS_CAMPO_LABEL[definicao.tipo] : '—'}
          {definicao?.unidade ? ` · ${definicao.unidade}` : ''}
        </div>

        {definicao && definicao.condicoes.length > 0 && (
          <div className="text-[11px] text-slate-500 mt-0.5">
            só se{' '}
            {resumoCondicoes(
              definicao.se_modo,
              definicao.condicoes,
              state.camposCatalogo,
              state.definicoesAtuais,
            )}
          </div>
        )}

        {definicao?.condicoes.map((condicao, condicaoIndice) => {
          if (isDadoHetmo(condicao.c)) return null;

          const posicaoDependencia = state.camposRascunho.findIndex(
            (campo) => campo.c === condicao.c,
          );
          if (posicaoDependencia >= 0 && posicaoDependencia < indice) return null;

          return (
            <div
              key={`${condicao.c}-${condicaoIndice}`}
              className="flex flex-wrap items-center gap-1.5 mt-1"
            >
              <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
                depende de «
                {getRotuloCurto(
                  condicao.c,
                  state.camposCatalogo,
                  state.definicoesAtuais,
                )}»,
                que{' '}
                {posicaoDependencia < 0 ? 'não está no formulário' : 'vem depois'}
              </span>
              <button
                type="button"
                onClick={() => state.corrigirDependencia(indice, condicao.c)}
                className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                {posicaoDependencia < 0 ? 'Incluir antes' : 'Mover para antes'}
              </button>
            </div>
          );
        })}
      </td>

      <td className="py-2.5 px-3 text-center">
        <input
          type="checkbox"
          aria-label={`Obrigatório: ${rotulo}`}
          checked={item.obrig}
          onChange={(event) =>
            state.alterarObrigatorio(indice, event.target.checked)
          }
          className="h-4 w-4 rounded border-slate-300 text-[#0052cc] mt-1"
        />
      </td>

      <td className="py-2.5 px-3">
        {ehOpcoes ? (
          <select
            aria-label={`Padrão: ${rotulo}`}
            value={item.padrao}
            onChange={(event) =>
              state.alterarPadrao(indice, event.target.value)
            }
            className="h-8 max-w-44 rounded-lg border border-slate-200 bg-white px-2 text-xs focus:outline-hidden"
          >
            <option value="">—</option>
            {opcoes.map((opcao) => (
              <option key={opcao} value={opcao}>
                {opcao}
              </option>
            ))}
          </select>
        ) : definicao?.tipo === 'int' || definicao?.tipo === 'dec' ? (
          <input
            type="number"
            step={definicao.tipo === 'dec' ? 'any' : '1'}
            aria-label={`Padrão: ${rotulo}`}
            value={item.padrao}
            onChange={(event) =>
              state.alterarPadrao(indice, event.target.value)
            }
            className="h-8 w-24 rounded-lg border border-slate-200 bg-white px-2 text-xs focus:outline-hidden"
          />
        ) : (
          <span className="text-xs text-slate-400">—</span>
        )}
      </td>

      <td className="py-2.5 px-3 whitespace-nowrap text-right">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={indice === 0}
            onClick={() => state.moverCampo(indice, -1)}
            title="Subir"
            aria-label={`Subir ${rotulo}`}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={indice === state.camposRascunho.length - 1}
            onClick={() => state.moverCampo(indice, 1)}
            title="Descer"
            aria-label={`Descer ${rotulo}`}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => state.removerCampo(indice)}
            title="Remover do formulário"
            aria-label={`Remover ${rotulo}`}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-rose-600 hover:bg-rose-50"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}
