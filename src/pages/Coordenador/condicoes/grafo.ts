import {
  DADOS_HETMO,
  type CampoFormulario,
  type CampoMedicao,
} from '@/types/coordenador.types';
import { getRotuloCurto } from './definicao';
import { isDadoHetmo } from './texto';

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