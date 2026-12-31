import { supabase } from "@/supabaseClient";

import type {
  AgendaSummary,
  AppointmentRow,
  CalendarDay,
  ChangeRequest,
  CompanyOption,
  HistoryRow,
  InstructionDetail,
  MyAccess,
  StageCounter,
  VisitUser,
  WorkChecklist,
  WorkHeader,
  WorkItemRow,
  WorkRow,
  WorkStage,
  MedicaoDetail,
  PermissoesMedicao,
} from "@/types/obra";

async function rpcRows<T>(name: string, args?: Record<string, unknown>): Promise<T[]> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  if (data === null) return [];
  if (Array.isArray(data)) return data as T[];
  return [data as T];
}

async function rpcValue<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) {
    console.error("Erro na RPC:", name, error);
    throw error;
  }
  return data as T;
}

export async function fetchMyAccess() {
  const rows = await rpcRows<MyAccess>("meu_acesso");
  return rows[0] ?? null;
}

export const fetchCompanies = () => rpcRows<CompanyOption>("minhas_empresas");

export function fetchWorks(
  filters: {
    etapas?: string[] | null;
    empresa?: number | null;
    cliente?: string | null;
    numero?: string | null;
    limite?: number;
    deslocamento?: number;
  } = {},
) {
  return rpcRows<WorkRow>("obras_painel", {
    p_etapas: filters.etapas?.length ? filters.etapas : null,
    p_empresa: filters.empresa ?? null,
    p_cliente: filters.cliente?.trim() || null,
    p_numero: filters.numero?.trim() || null,
    p_limite: filters.limite ?? 50,
    p_deslocamento: filters.deslocamento ?? 0,
  });
}

export function fetchStageCounters(
  filters: {
    empresa?: number | null;
    cliente?: string | null;
    numero?: string | null;
  } = {},
) {
  return rpcRows<StageCounter>("obras_painel_contadores", {
    p_empresa: filters.empresa ?? null,
    p_cliente: filters.cliente?.trim() || null,
    p_numero: filters.numero?.trim() || null,
    p_situacao: "TODAS",
  });
}

export async function fetchWorkHeader(obra: number) {
  const rows = await rpcRows<WorkHeader>("obra_cabecalho", { p_obra: obra });
  return rows[0] ?? null;
}

export const fetchWorkStages = (obra: number) =>
  rpcRows<WorkStage>("situacao_etapas", { p_obra: obra });

export async function fetchWorkChecklist(obra: number) {
  const rows = await rpcRows<WorkChecklist>("checklist_obra", { p_obra: obra });
  return rows[0] ?? null;
}

export async function fetchInstruction(obra: number) {
  const rows = await rpcRows<InstructionDetail>("detalhe_instrucao", { p_obra: obra });
  return rows[0] ?? null;
}

export const fetchWorkItems = (obra: number) =>
  rpcRows<WorkItemRow>("itens_obra", { p_obra: obra });

export const fetchWorkHistory = (obra: number, etapa?: string | null) =>
  rpcRows<HistoryRow>("historico_obra", { p_obra: obra, p_etapa: etapa ?? null });

export async function fetchAgendaSummary() {
  const rows = await rpcRows<AgendaSummary>("minha_agenda_resumo");
  if (!rows[0]) return { hoje: 0, proximas: 0, atrasadas: 0, no_titulo: 0 };
  return rows[0];
}

export const fetchCalendar = (month: string) =>
  rpcRows<CalendarDay>("minha_agenda_calendario", { p_mes: month });

export function fetchAgenda(from?: string, until?: string) {
  const args =
    from || until
      ? { p_de: from ?? null, p_ate: until ?? null }
      : undefined;
  return rpcRows<AppointmentRow>("minha_agenda", args);
}

export async function fetchPendingRequestCount() {
  return rpcValue<number>("n_pedidos_pendentes");
}

export const fetchChangeRequests = () =>
  rpcRows<ChangeRequest>("pedidos_mudanca_pendentes");

export const fetchVisitUsers = (search: string, company: number | null) =>
  rpcRows<VisitUser>("usuarios_para_visita", {
    p_busca: search || null,
    p_empresa: company,
    p_limite: 50,
  });

export const fetchScheduleConflicts = (
  participants: string[],
  start: string,
  ignoreVisit: string | null = null,
) =>
  rpcRows<Record<string, unknown>>("conflitos_de_horario", {
    p_participantes: participants,
    p_inicio: start,
    p_ignorar_visita: ignoreVisit,
  });

export const confirmDeadline = (obra: number, days: number) =>
  rpcValue<string>("confirmar_prazo", { p_obra: obra, p_dias: days });

export const confirmAddress = (obra: number, address: string, note: string | null) =>
  rpcValue<string>("confirmar_endereco", {
    p_obra: obra,
    p_endereco: address,
    p_observacao: note,
  });

export const scheduleVisit = (
  obra: number,
  start: string,
  participants: string[],
  observation: string | null,
) =>
  rpcValue<string>("agendar_visita", {
    p_obra: obra,
    p_tipo: "INSTRUCAO",
    p_inicio: start,
    p_participantes: participants,
    p_observacao: observation,
  });

export const rescheduleVisit = (visit: string, start: string, reason: string) =>
  rpcValue<string>("reagendar_visita", {
    p_visita: visit,
    p_inicio: start,
    p_motivo: reason,
  });

export const setVisitParticipants = (visit: string, participants: string[]) =>
  rpcValue<string>("definir_participantes", {
    p_visita: visit,
    p_participantes: participants,
  });

export const cancelVisit = (visit: string, reason: string) =>
  rpcValue<string>("cancelar_visita", { p_visita: visit, p_motivo: reason });

export const recordVisitExecution = (
  visit: string,
  executedAt: string,
  note: string | null,
) =>
  rpcValue<string>("registrar_execucao", {
    p_visita: visit,
    p_executada_em: executedAt,
    p_observacao: note,
  });

export const dismissInstruction = (obra: number, justification: string) =>
  rpcValue<string>("dispensar_instrucao", {
    p_obra: obra,
    p_justificativa: justification,
  });

export const reopenInstruction = (obra: number) =>
  rpcValue<string>("reabrir_instrucao", { p_obra: obra });

export const requestVisitChange = (
  visit: string,
  type: "REMARCAR" | "CANCELAR",
  reason: string,
  newStart: string | null,
) =>
  rpcValue<string>("solicitar_mudanca_visita", {
    p_visita: visit,
    p_tipo_pedido: type,
    p_justificativa: reason,
    p_novo_inicio: newStart,
  });

export const cancelVisitChangeRequest = (request: string) =>
  rpcValue<string>("cancelar_solicitacao_visita", { p_pedido: request });

export const decideVisitChangeRequest = (
  request: string,
  approve: boolean,
  reason: string | null,
) =>
  rpcValue<string>("decidir_solicitacao_visita", {
    p_pedido: request,
    p_aprovar: approve,
    p_motivo: reason,
  });

export async function fetchMedicaoDetail(
  workId: number,
): Promise<MedicaoDetail | null> {
  const { data, error } = await supabase.rpc("detalhe_medicao", {
    p_obra: workId,
  });
  if (error) throw error;
  return (Array.isArray(data) ? data[0] : data) ?? null;
}

export async function fetchPermissoesMedicao(
  workId: number,
): Promise<PermissoesMedicao | null> {
  const { data, error } = await supabase.rpc("permissoes_medicao", {
    p_obra: workId,
  });
  if (error) throw error;
  return (Array.isArray(data) ? data[0] : data) ?? null;
}

export async function definirMedicaoGarantida(
  workId: number,
  data: string,
  justificativa: string,
): Promise<void> {
  const { error } = await supabase.rpc("definir_medicao_garantida", {
    p_obra: workId,
    p_data: data,
    p_justificativa: justificativa,
  });
  if (error) throw error;
}

export async function desfazerMedicaoGarantida(workId: number): Promise<void> {
  const { error } = await supabase.rpc("desfazer_medicao_garantida", {
    p_obra: workId,
  });
  if (error) throw error;
}

export async function agendarVisitaMedicao(params: {
  workId: number;
  inicio: string;
  participantes: string[];
  observacao?: string | null;
}): Promise<void> {
  const { error } = await supabase.rpc("agendar_visita", {
    p_obra: params.workId,
    p_tipo: "MEDICAO",
    p_inicio: params.inicio,
    p_participantes: params.participantes,
    p_observacao: params.observacao ?? null,
  });
  if (error) throw error;
}

export async function concluirEtapaMedicao(
  workId: number,
  parcial?: string | null,
): Promise<void> {
  const { error } = await supabase.rpc("definir_situacao_etapa", {
    p_obra: workId,
    p_etapa: "MEDICAO",
    p_situacao: "CONCLUIDA",
    p_parcial: parcial ?? null,
  });
  if (error) throw error;
}