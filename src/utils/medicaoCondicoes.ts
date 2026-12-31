import type {
  CampoFormularioMedicao,
  CondicaoCampo,
  DefinicaoCampoMedicao,
  FormularioTipologiaPublicado,
  GrupoRelatorioMedicao,
  ItemMedir,
  LinhaRelatorioMedicao,
} from '@/types/medicao.types';

export function opcoesDoCampo(
  def: DefinicaoCampoMedicao,
  folhas?: number | null,
): string[] {
  if (def.tipo === 'bool') return ['Sim', 'Não'];
  if (def.tipo === 'folha') {
    const total = Math.max(folhas ?? 1, 1);
    return Array.from({ length: total }, (_, i) => `${i + 1}ª folha`);
  }
  return def.opcoes ?? [];
}

function valorParaCondicao(
  codigo: string,
  form: FormularioTipologiaPublicado,
  item: Pick<ItemMedir, 'folhas' | 'tem_vidro'>,
  respostas: Record<string, string>,
  visitados: Set<string>,
): string | number | null {
  if (codigo === 'h_folhas') return item.folhas ?? null;
  if (codigo === 'h_vidro') return item.tem_vidro === false ? 'Não' : 'Sim';
  if (visitados.has(codigo)) return null;

  const campo = form.campos.find((c) => c.c === codigo);
  if (!campo) return null;

  if (!campoVisivel(campo, form, item, respostas, visitados)) return null;

  const raw = respostas[codigo];
  if (raw !== undefined && raw !== '') return raw;
  return campo.padrao || null;
}

function condicaoAtendida(
  cond: CondicaoCampo,
  form: FormularioTipologiaPublicado,
  item: Pick<ItemMedir, 'folhas' | 'tem_vidro'>,
  respostas: Record<string, string>,
  visitados: Set<string>,
): boolean {
  const atual = valorParaCondicao(cond.c, form, item, respostas, visitados);
  if (atual === null || atual === '') return false;

  if (cond.op === '≥') return Number(atual) >= Number(cond.v);
  if (cond.op === '≤') return Number(atual) <= Number(cond.v);
  if (cond.op === '>') return Number(atual) > Number(cond.v);
  if (cond.op === '<') return Number(atual) < Number(cond.v);

  const igual =
    cond.c === 'h_folhas'
      ? Number(atual) === Number(cond.v)
      : String(atual) === String(cond.v);

  return cond.op === '≠' ? !igual : igual;
}

export function campoVisivel(
  campo: CampoFormularioMedicao,
  form: FormularioTipologiaPublicado,
  item: Pick<ItemMedir, 'folhas' | 'tem_vidro'>,
  respostas: Record<string, string>,
  visitados = new Set<string>(),
): boolean {
  const def = form.definicoes[campo.c];
  const conds = def?.condicoes ?? [];
  if (!def || conds.length === 0) return true;

  const proximoVisitados = new Set(visitados);
  proximoVisitados.add(campo.c);

  const resultados = conds.map((cd) =>
    condicaoAtendida(cd, form, item, respostas, proximoVisitados),
  );
  return def.se_modo === 'qualquer'
    ? resultados.some(Boolean)
    : resultados.every(Boolean);
}

export function limparEValidarRespostas(
  form: FormularioTipologiaPublicado,
  item: Pick<ItemMedir, 'folhas' | 'tem_vidro'>,
  respostasBrutas: Record<string, string>,
): { respostas: Record<string, string>; faltando: string[] } {
  const respostas: Record<string, string> = {};
  const faltando: string[] = [];

  for (const campo of form.campos) {
    const def = form.definicoes[campo.c];
    if (!def || def.tipo === 'foto') continue;
    if (!campoVisivel(campo, form, item, respostasBrutas)) continue;

    const bruto = respostasBrutas[campo.c];
    const valor = (bruto !== undefined && bruto !== '' ? bruto : campo.padrao ?? '').trim();

    if (campo.obrig && !valor) {
      faltando.push(def.rotulo.replace(/\?$/, ''));
      continue;
    }

    if (valor !== '') {
      respostas[campo.c] = valor;
    }
  }

  return { respostas, faltando };
}

export function agruparRelatorioMedicao(
  linhas: LinhaRelatorioMedicao[],
  agruparIguais: boolean,
): GrupoRelatorioMedicao[] {
  if (!agruparIguais) {
    return linhas.map((linha) => ({
      chave: linha.unidade_id,
      item_codigo: linha.item_codigo,
      tipologia_nome: linha.tipologia_nome,
      versao_formulario: linha.versao_formulario,
      unidades: [linha],
    }));
  }

  const mapa = new Map<string, GrupoRelatorioMedicao>();
  for (const linha of linhas) {
    const pares = linha.campos
      .filter((c) => c.c !== 'fotos')
      .map((c) => [c.c, linha.respostas[c.c] ?? '']);
    const chave = JSON.stringify([
      linha.item_codigo,
      linha.tipologia_nome,
      linha.versao_formulario,
      pares,
    ]);

    const grupo = mapa.get(chave);
    if (grupo) {
      grupo.unidades.push(linha);
    } else {
      mapa.set(chave, {
        chave,
        item_codigo: linha.item_codigo,
        tipologia_nome: linha.tipologia_nome,
        versao_formulario: linha.versao_formulario,
        unidades: [linha],
      });
    }
  }

  return Array.from(mapa.values());
}