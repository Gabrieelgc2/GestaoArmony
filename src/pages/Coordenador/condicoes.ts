import {
  DADOS_HETMO,
  type CampoFormulario,
  type CampoMedicao,
  type CampoTipo,
  type CondicaoCampo,
  type CondicaoOperador,
  type DefinicaoCampoFormulario,
  type ItemCoordenacao,
  type SeModo,
  type TipologiaMedicao,
} from '@/types/coordenador.types';

export function isDadoHetmo(codigo: string): boolean {
  return codigo.startsWith('h_');
}

export function slugifyCodigo(texto: string): string {
  const base = texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  const comLetra = base && /^[a-z]/.test(base) ? base : base ? `c_${base}` : 'campo';
  return comLetra.slice(0, 32);
}

export function getDefinicaoCampo(
  codigo: string,
  campos: CampoMedicao[],
  definicoes?: Record<string, DefinicaoCampoFormulario>,
): DefinicaoCampoFormulario | null {
  const doCatalogo = campos.find((c) => c.codigo === codigo);
  if (doCatalogo) {
    return {
      rotulo: doCatalogo.rotulo,
      tipo: doCatalogo.tipo,
      unidade: doCatalogo.unidade,
      opcoes: doCatalogo.opcoes,
      se_modo: doCatalogo.se_modo ?? 'todas',
      condicoes: doCatalogo.condicoes ?? [],
    };
  }
  return definicoes?.[codigo] ?? null;
}

export interface FonteCondicaoResolvida {
  codigo: string;
  rotulo: string;
  rotuloCurto: string;
  tipo: CampoTipo | 'num';
  opcoes: string[];
  operadores: CondicaoOperador[];
}

export function resolverFonteCondicao(
  codigo: string,
  campos: CampoMedicao[],
  definicoes?: Record<string, DefinicaoCampoFormulario>,
): FonteCondicaoResolvida | null {
  const dadoHetmo = DADOS_HETMO.find((dado) => dado.codigo === codigo);
  if (dadoHetmo) {
    return {
      codigo,
      rotulo: dadoHetmo.rotulo,
      rotuloCurto: dadoHetmo.rotuloCurto,
      tipo: dadoHetmo.tipo,
      opcoes: dadoHetmo.opcoes ?? [],
      operadores: dadoHetmo.tipo === 'num' ? ['=', '≠', '≥', '≤', '>', '<'] : ['=', '≠'],
    };
  }

  const definicao = getDefinicaoCampo(codigo, campos, definicoes);
  if (!definicao) return null;

  const tipoNumerico =
    definicao.tipo === 'int' || definicao.tipo === 'dec' || definicao.tipo === 'folha';

  return {
    codigo,
    rotulo: definicao.rotulo,
    rotuloCurto: definicao.rotulo,
    tipo: definicao.tipo,
    opcoes: getOpcoesCampo(definicao.tipo, definicao.opcoes, 4),
    operadores: tipoNumerico ? ['=', '≠', '≥', '≤', '>', '<'] : ['=', '≠'],
  };
}

export function getRotuloCurto(
  codigo: string,
  campos: CampoMedicao[],
  definicoes?: Record<string, DefinicaoCampoFormulario>,
): string {
  return resolverFonteCondicao(codigo, campos, definicoes)?.rotuloCurto ?? codigo;
}

export function getOpcoesCampo(
  tipo: CampoTipo,
  opcoes: string[] | null | undefined,
  folhas = 4,
): string[] {
  if (tipo === 'bool') return ['Sim', 'Não'];
  if (tipo === 'folha') {
    const total = Math.max(folhas || 1, 1);
    return Array.from({ length: total }, (_, idx) => `${idx + 1}ª folha`);
  }
  return opcoes ?? [];
}

export function resumoCondicoes(
  seModo: SeModo,
  condicoes: CondicaoCampo[],
  campos: CampoMedicao[],
  definicoes?: Record<string, DefinicaoCampoFormulario>,
): string {
  if (!condicoes.length) return 'sempre';
  const separador = seModo === 'qualquer' ? ' ou ' : ' e ';
  return condicoes
    .map((cd) => `${getRotuloCurto(cd.c, campos, definicoes)} ${cd.op} ${cd.v}`)
    .join(separador);
}

export function dependeDe(
  codigoA: string,
  codigoB: string,
  campos: CampoMedicao[],
  visitados = new Set<string>(),
): boolean {
  if (visitados.has(codigoA)) return false;
  visitados.add(codigoA);

  const campo = campos.find((c) => c.codigo === codigoA);
  if (!campo?.condicoes?.length) return false;

  return campo.condicoes.some(
    (cd) => cd.c === codigoB || dependeDe(cd.c, codigoB, campos, visitados),
  );
}

export function getFontesDisponiveisCondicao(
  codigoAtual: string,
  campos: CampoMedicao[],
) {
  const camposElegiveis = campos.filter(
    (c) =>
      c.ativo &&
      c.codigo !== codigoAtual &&
      (c.tipo === 'sel' || c.tipo === 'bool') &&
      (!codigoAtual || !dependeDe(c.codigo, codigoAtual, campos)),
  );

  return [
    ...DADOS_HETMO.map((d) => ({
      codigo: d.codigo,
      rotulo: d.rotulo,
      tipo: d.tipo,
    })),
    ...camposElegiveis.map((c) => ({
      codigo: c.codigo,
      rotulo: c.rotulo,
      tipo: c.tipo,
    })),
  ];
}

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

/**
 * Insere um campo na posição indicada trazendo antes quaisquer campos dos quais ele depende
 * (e que ainda não estão no formulário).
 */
export function inserirCampoComDependencias(
  listaAtual: CampoFormulario[],
  codigoNovo: string,
  posicaoAlvo: number,
  camposCatalogo: CampoMedicao[],
): { campos: CampoFormulario[]; adicionadosExtras: string[] } {
  const next = [...listaAtual];
  const adicionadosExtras: string[] = [];

  const inserir = (codigo: string, pos: number): number => {
    const campo = camposCatalogo.find((c) => c.codigo === codigo);
    if (campo?.condicoes?.length) {
      for (const cd of campo.condicoes) {
        if (!isDadoHetmo(cd.c) && !next.some((item) => item.c === cd.c)) {
          pos = inserir(cd.c, pos);
          adicionadosExtras.push(getRotuloCurto(cd.c, camposCatalogo));
        }
      }
    }
    if (!next.some((item) => item.c === codigo)) {
      next.splice(pos, 0, { c: codigo, obrig: false, padrao: '' });
      return pos + 1;
    }
    return pos;
  };

  inserir(codigoNovo, Math.max(0, Math.min(posicaoAlvo, next.length)));
  return { campos: next, adicionadosExtras };
}

export function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function sugerirTipologiaParaItem(
  item: Pick<ItemCoordenacao, 'descricao' | 'modelo'>,
  tipologias: TipologiaMedicao[],
): TipologiaMedicao | null {
  const textoItem = normalizarTexto(`${item.descricao ?? ''} ${item.modelo ?? ''}`);
  if (!textoItem) return null;
  const textoCompacto = textoItem.replace(/[\s\-_/]+/g, '');

  const ativas = tipologias.filter((t) => t.ativa);
  if (!ativas.length) return null;

  const exata = ativas
    .filter((t) => {
      const nomeNorm = normalizarTexto(t.nome);
      const nomeCompacto = nomeNorm.replace(/[\s\-_/]+/g, '');
      return (
        (nomeNorm && textoItem.includes(nomeNorm)) ||
        (nomeCompacto.length >= 4 && textoCompacto.includes(nomeCompacto))
      );
    })
    .sort((a, b) => b.nome.length - a.nome.length)[0];
  if (exata) return exata;

  const palavrasIgnoradas = new Set(['de', 'do', 'da', 'com', 'sem', 'e', 'a', 'o', 'em', 'para']);

  const correspondenciaTodosTokens = ativas
    .filter((tip) => {
      const tokens = normalizarTexto(tip.nome)
        .split(/[\s\-_/]+/)
        .filter((tok) => tok.length >= 3 && !palavrasIgnoradas.has(tok));
      if (!tokens.length) return false;
      return tokens.every((tok) => textoItem.includes(tok));
    })
    .sort((a, b) => b.nome.length - a.nome.length)[0];

  return correspondenciaTodosTokens ?? null;
}

export function isCampoDeFabrica(campo: CampoMedicao): boolean {
  return Boolean(campo.de_fabrica ?? campo.fabrica);
}
