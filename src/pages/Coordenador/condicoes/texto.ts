import { type CampoMedicao } from '@/types/coordenador.types';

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

export function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function isCampoDeFabrica(campo: CampoMedicao): boolean {
  return Boolean(campo.de_fabrica ?? campo.fabrica);
}