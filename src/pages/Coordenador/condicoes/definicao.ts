import {
  DADOS_HETMO,
  type CampoMedicao,
  type CampoTipo,
  type CondicaoCampo,
  type CondicaoOperador,
  type DefinicaoCampoFormulario,
  type SeModo,
} from '@/types/coordenador.types';

export interface FonteCondicaoResolvida {
  codigo: string;
  rotulo: string;
  rotuloCurto: string;
  tipo: CampoTipo | 'num';
  opcoes: string[];
  operadores: CondicaoOperador[];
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

export function resolverCondicao(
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
  return resolverCondicao(codigo, campos, definicoes)?.rotuloCurto ?? codigo;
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
