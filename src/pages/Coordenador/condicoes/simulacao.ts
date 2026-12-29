import {
  type CampoFormulario,
  type CampoMedicao,
  type CondicaoCampo,
  type DefinicaoCampoFormulario,
} from '@/types/coordenador.types';
import { getDefinicaoCampo } from './definicao';

export interface SimulacaoContext {
  folhas: number;
  temVidro: 'Sim' | 'Não';
  respostas: Record<string, string>;
}

function getValorSimulado(
  codigo: string,
  camposForm: CampoFormulario[],
  camposCatalogo: CampoMedicao[],
  definicoes: Record<string, DefinicaoCampoFormulario>,
  ctx: SimulacaoContext,
  pilha = new Set<string>(),
): string | number | null {
  if (codigo === 'h_folhas') return ctx.folhas;
  if (codigo === 'h_vidro') return ctx.temVidro;

  if (pilha.has(codigo)) return null;
  pilha.add(codigo);

  const item = camposForm.find((f) => f.c === codigo);
  if (!item) return null;
  if (!campoVisivel(item, camposForm, camposCatalogo, definicoes, ctx, pilha)) {
    return null;
  }

  const resposta = ctx.respostas[codigo];
  if (resposta !== undefined && resposta !== '') return resposta;
  return item.padrao || null;
}

function avaliarCondicao(
  cd: CondicaoCampo,
  camposForm: CampoFormulario[],
  camposCatalogo: CampoMedicao[],
  definicoes: Record<string, DefinicaoCampoFormulario>,
  ctx: SimulacaoContext,
  pilha: Set<string>,
): boolean {
  const valor = getValorSimulado(cd.c, camposForm, camposCatalogo, definicoes, ctx, pilha);
  if (valor === null || valor === '') return false;

  if (cd.op === '≥' || cd.op === '≤' || cd.op === '>' || cd.op === '<') {
    const nVal = Number(valor);
    const nRef = Number(cd.v);
    if (Number.isNaN(nVal) || Number.isNaN(nRef)) return false;
    if (cd.op === '≥') return nVal >= nRef;
    if (cd.op === '≤') return nVal <= nRef;
    if (cd.op === '>') return nVal > nRef;
    return nVal < nRef;
  }

  const igual =
    cd.c === 'h_folhas' ? Number(valor) === Number(cd.v) : String(valor) === String(cd.v);
  return cd.op === '≠' ? !igual : igual;
}

export function campoVisivel(
  item: CampoFormulario,
  camposForm: CampoFormulario[],
  camposCatalogo: CampoMedicao[],
  definicoes: Record<string, DefinicaoCampoFormulario>,
  ctx: SimulacaoContext,
  pilha = new Set<string>(),
): boolean {
  const def = getDefinicaoCampo(item.c, camposCatalogo, definicoes);
  if (!def || !def.condicoes.length) return true;

  const resultados = def.condicoes.map((cd) =>
    avaliarCondicao(cd, camposForm, camposCatalogo, definicoes, ctx, new Set(pilha)),
  );
  return def.se_modo === 'qualquer' ? resultados.some(Boolean) : resultados.every(Boolean);
}