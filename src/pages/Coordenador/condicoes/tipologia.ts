import {
  type ItemCoordenacao,
  type TipologiaMedicao,
} from '@/types/coordenador.types';
import { normalizarTexto } from './texto';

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