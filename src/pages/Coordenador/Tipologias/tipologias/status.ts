import type { TipologiaMedicao } from '@/types/coordenador.types';

export function getStatusTipologia(tip: TipologiaMedicao) {
  if (!tip.ativa) {
    return { label: 'Inativa', className: 'bg-rose-100 text-rose-700' };
  }
  if (tip.n_campos === 0) {
    return { label: 'Sem formulário', className: 'bg-slate-200 text-slate-700' };
  }
  if (tip.precisa_publicar || !tip.versao_publicada) {
    return { label: 'Rascunho', className: 'bg-amber-100 text-amber-800' };
  }
  return { label: 'Publicado', className: 'bg-emerald-100 text-emerald-800' };
}