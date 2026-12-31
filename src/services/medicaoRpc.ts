import { supabase } from '@/supabaseClient';
import type {
  ConfirmarExecucaoResultado,
  FormularioTipologiaMedicao,
  ItemMedir,
  LinhaRelatorioMedicao,
  SalvarUnidadeInput,
  SalvarUnidadeResultado,
} from '@/types/medicao.types';

const BUCKET_FOTOS = 'medicao-fotos';

async function rpcRows<T>(name: string, args?: Record<string, unknown>): Promise<T[]> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  if (data === null) return [];
  return Array.isArray(data) ? (data as T[]) : [data as T];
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

/* ---- Itens e formulário ---- */

export function carregarItensMedir(obra: number): Promise<ItemMedir[]> {
  return rpcRows<ItemMedir>('itens_medir', { p_obra: obra });
}

export async function indicarTipologiaItem(
  linha: number,
  tipologiaId: string,
): Promise<void> {
  const { error } = await supabase.rpc('indicar_tipologia_item', {
    p_linha: linha,
    p_tipologia: tipologiaId,
  });
  if (error) throw error;
}

export function carregarFormularioPublicado(
  tipologiaId: string,
): Promise<FormularioTipologiaMedicao> {
  return rpcObject<FormularioTipologiaMedicao>('formulario_tipologia', {
    p_id: tipologiaId,
    p_origem: 'PUBLICADA',
  });
}


export function salvarUnidadeMedicao(
  input: SalvarUnidadeInput,
): Promise<SalvarUnidadeResultado> {
  return rpcObject<SalvarUnidadeResultado>('salvar_unidade_medicao', {
    p_id: input.id,
    p_linha: input.linha,
    p_indice: input.indice,
    p_respostas: input.respostas,
    p_repetida_de: input.repetidaDe ?? null,
  });
}

/* ---- Fotos (Storage + RPC) ---- */

export async function enviarERegistrarFotoMedicao(params: {
  obra: number;
  unidadeId: string;
  arquivo: Blob;
  fotoId?: string;
}): Promise<{ id: string; caminho: string }> {
  const fotoId = params.fotoId ?? crypto.randomUUID();
  const caminho = `${params.obra}/${params.unidadeId}/${fotoId}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_FOTOS)
    .upload(caminho, params.arquivo, {
      contentType: 'image/jpeg',
      upsert: false,
    });
  if (uploadError) throw uploadError;

  const { error: rpcError } = await supabase.rpc('registrar_foto_medicao', {
    p_id: fotoId,
    p_unidade: params.unidadeId,
    p_caminho: caminho,
  });
  if (rpcError) {
    await supabase.storage.from(BUCKET_FOTOS).remove([caminho]);
    throw rpcError;
  }

  return { id: fotoId, caminho };
}

export async function removerFotoMedicao(fotoId: string): Promise<void> {
  const { data: caminho, error } = await supabase.rpc('remover_foto_medicao', {
    p_id: fotoId,
  });
  if (error) throw error;
  if (caminho) {
    await supabase.storage.from(BUCKET_FOTOS).remove([String(caminho)]);
  }
}

export async function criarUrlAssinadaFoto(
  caminho: string,
  expiresInSeconds = 3600,
): Promise<string> {
  const { data, error } = await supabase.storage
    .from(BUCKET_FOTOS)
    .createSignedUrl(caminho, expiresInSeconds);
  if (error || !data?.signedUrl) {
    throw error ?? new Error('Não foi possível gerar a URL da foto.');
  }
  return data.signedUrl;
}

/* ---- Confirmação e relatório ---- */

export function confirmarExecucaoMedicao(
  obra: number,
  observacao?: string,
): Promise<ConfirmarExecucaoResultado> {
  return rpcObject<ConfirmarExecucaoResultado>('confirmar_execucao_medicao', {
    p_obra: obra,
    p_observacao: observacao?.trim() || null,
  });
}

export function carregarRelatorioMedicao(
  obra: number,
  linha: number | null = null,
): Promise<LinhaRelatorioMedicao[]> {
  return rpcRows<LinhaRelatorioMedicao>('relatorio_medicao', {
    p_obra: obra,
    p_linha: linha,
  });
}
