import type { CampoFormulario } from '@/types/coordenador.types';

export function moverCampoNaLista(
  lista: CampoFormulario[],
  indice: number,
  direcao: -1 | 1,
): CampoFormulario[] | null {
  const destino = indice + direcao;
  if (destino < 0 || destino >= lista.length) return null;

  const next = [...lista];
  const [movido] = next.splice(indice, 1);
  next.splice(destino, 0, movido);
  return next;
}

export function corrigirDependenciaNaLista(
  lista: CampoFormulario[],
  indiceAtual: number,
  depCodigo: string,
): CampoFormulario[] {
  const next = [...lista];
  const posExistente = next.findIndex((item) => item.c === depCodigo);

  if (posExistente >= 0) {
    const [movido] = next.splice(posExistente, 1);
    const novaPos = posExistente < indiceAtual ? indiceAtual - 1 : indiceAtual;
    next.splice(novaPos, 0, movido);
  } else {
    next.splice(indiceAtual, 0, { c: depCodigo, obrig: false, padrao: '' });
  }

  return next;
}

export function atualizarItemDaLista(
  lista: CampoFormulario[],
  indice: number,
  patch: Partial<CampoFormulario>,
): CampoFormulario[] {
  return lista.map((item, i) => (i === indice ? { ...item, ...patch } : item));
}