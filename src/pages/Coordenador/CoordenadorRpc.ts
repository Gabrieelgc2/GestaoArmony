import { supabase } from '@/supabaseClient';
import type {
  CampoFormulario,
  CampoMedicao,
  FormularioTipologia,
  ItemCoordenacao,
  ObraCoordenacao,
  ObrasCoordenacaoFiltros,
  SalvarCampoInput,
  TipologiaMedicao,
} from '@/types/coordenador.types';
import { OBRAS_COORDENACAO_PAGE_SIZE } from '@/types/coordenador.types';

async function rpcRows<T>(name: string, args?: Record<string, unknown>): Promise<T[]> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  if (data === null) return [];
  if (Array.isArray(data)) return data as T[];
  return [data as T];
}

async function rpcObject<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  const value = Array.isArray(data) ? data[0] : data;
  if (value === undefined || value === null) {
    throw new Error(`O RPC ${name} não retornou dados.`);
  }
  return value as T;
}

async function rpcValue<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data as T;
}

/* ---- Campos ---- */

export function carregarCamposMedicao(inativos = true): Promise<CampoMedicao[]> {
  return rpcRows<CampoMedicao>('campos_medicao', { p_inativos: inativos });
}

export function salvarCampoMedicao(input: SalvarCampoInput): Promise<'criado' | 'atualizado'> {
  return rpcValue<'criado' | 'atualizado'>('salvar_campo_medicao', {
    p_codigo: input.codigo,
    p_rotulo: input.rotulo.trim(),
    p_tipo: input.tipo,
    p_unidade: input.unidade?.trim() || null,
    p_opcoes: input.tipo === 'sel' ? input.opcoes : null,
    p_se_modo: input.se_modo,
    p_condicoes: input.condicoes,
    p_ativo: input.ativo,
  });
}

/* ---- Tipologias e formulários ---- */

export function carregarTipologiasMedicao(inativas = true): Promise<TipologiaMedicao[]> {
  return rpcRows<TipologiaMedicao>('tipologias_medicao', { p_inativas: inativas });
}

export function salvarTipologiaMedicao(input: {
  id: string | null;
  nome: string;
  ativa: boolean;
}): Promise<string> {
  return rpcValue<string>('salvar_tipologia_medicao', {
    p_id: input.id,
    p_nome: input.nome.trim(),
    p_ativa: input.ativa,
  });
}

export function carregarFormularioTipologia(
  id: string,
  options?: { origem?: 'RASCUNHO' | 'PUBLICADA'; versao?: number },
): Promise<FormularioTipologia> {
  const args: Record<string, unknown> = { p_id: id };
  if (options?.origem) args.p_origem = options.origem;
  if (options?.versao !== undefined) args.p_versao = options.versao;
  return rpcObject<FormularioTipologia>('formulario_tipologia', args);
}

export function salvarFormularioMedicao(
  id: string,
  campos: CampoFormulario[],
): Promise<unknown> {
  return rpcValue('salvar_formulario_medicao', {
    p_id: id,
    p_campos: campos.map((campo) => ({
      c: campo.c,
      obrig: campo.obrig,
      padrao: campo.padrao ?? '',
    })),
  });
}

export function publicarTipologiaMedicao(id: string): Promise<string> {
  return rpcValue<string>('publicar_tipologia_medicao', { p_id: id });
}

export async function carregarFormularioPadraoMedicao(): Promise<CampoFormulario[]> {
  const { data, error } = await supabase.rpc('formulario_padrao_medicao');
  if (error) throw error;
  return (data ?? []) as CampoFormulario[];
}


/* ---- Obras e associação de tipologias ---- */

export function carregarObrasCoordenacao(
  filtros: ObrasCoordenacaoFiltros = {},
): Promise<ObraCoordenacao[]> {
  return rpcRows<ObraCoordenacao>('obras_coordenacao', {
    p_empresa: filtros.empresa ?? null,
    p_so_sem_tipologia: filtros.soSemTipologia ?? false,
    p_cliente: filtros.cliente?.trim() || null,
    p_numero: filtros.numero?.trim() || null,
    p_situacao_medicao: filtros.situacaoMedicao ?? 'EM_ANDAMENTO',
    p_limite: filtros.limite ?? OBRAS_COORDENACAO_PAGE_SIZE,
    p_deslocamento: filtros.deslocamento ?? 0,
  });
}

export function carregarItensCoordenacao(obra: number): Promise<ItemCoordenacao[]> {
  return rpcRows<ItemCoordenacao>('itens_coordenacao', { p_obra: obra });
}

export function associarTipologiaMedicao(
  obra: number,
  linhas: number[],
  tipologiaId: string | null,
): Promise<number> {
  return rpcValue<number>('associar_tipologia_medicao', {
    p_obra: obra,
    p_linhas: linhas,
    p_tipologia: tipologiaId,
  });
}

export function aplicarSugestoesMedicao(obra: number): Promise<number> {
  return rpcValue<number>('aplicar_sugestoes_medicao', {
    p_obra: obra,
  });
}