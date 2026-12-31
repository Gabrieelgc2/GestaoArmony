export interface MyAccess {
  usuario_id: string;
  nome: string;
  email: string;
  funcao: string;
  master: boolean;
  mostra_administracao: boolean;
  mostra_coordenacao: boolean;
  pode_decidir_pedidos: boolean;
  todas_empresas: boolean;
  n_empresas: number;
  etapas: AccessStage[];
  etapas_completo: string[];
  etapas_consulta: string[];
}

export interface AccessStage {
  codigo: string;
  nome: string;
  ordem: number;
  nivel: "CONSULTA" | "COMPLETO";
  pode_agir: boolean;
}

export interface CompanyOption {
  empresa_codigo: number;
  empresa_nome: string;
}

export interface WorkRow {
  obra_hetmo: number;
  numero: string | number;
  versao: string | number | null;
  cliente: string;
  empresa_codigo: number;
  empresa_nome: string;
  etapas_em_andamento: string[];
  em_andamento: string;
  proximo_passo: string | null;
  recebido_em: string | null;
}

export interface WorkHeader {
  obra_hetmo: number;
  numero: string | number;
  versao: string | number | null;
  cliente: string;
  contato_cliente: string | null;
  empresa_codigo: number;
  empresa_nome: string;
  endereco_instalacao: string | null;
  endereco_observacao: string | null;
  prazo_dias: number | null;
  recebido_em: string | null;
}

export interface WorkStage {
  etapa_codigo: string;
  etapa_nome: string;
  ordem: number;
  situacao: "NAO_INICIADA" | "EM_ANDAMENTO" | "CONCLUIDA";
  parcial: string | null;
}

export interface WorkChecklist {
  prazo_status: "PENDENTE" | "OK" | null;
  endereco_status: "PENDENTE" | "OK" | null;
  instrucao_status: string | null;
  medicao_status: string | null;
}

export interface InstructionDetail {
  prazo_dias: number | null;
  prazo_status: "PENDENTE" | "OK";
  endereco_sugerido: string | null;
  endereco_instalacao: string | null;
  endereco_observacao: string | null;
  endereco_status: "PENDENTE" | "OK";
  instrucao_status: "PENDENTE" | "DISPENSADA" | "AGENDADA" | "EXECUTADA" | "ATRASADA";
  instrucao_visita_id: string | null;
  instrucao_inicio: string | null;
  instrucao_participantes: string[] | null;
  instrucao_pedido_id: string | null;
  instrucao_dispensa_justificativa: string | null;
  pode_agir: boolean;
}

export interface WorkItemRow {
  hetmo_linha: number;
  ordem: number;
  modelo: string | null;
  posicao: string | null;
  fachada: string | null;
  cor: string | null;
  largura: number | null;
  altura: number | null;
  quantidade: number;
  descricao: string | null;
  etapa_codigo: string | null;
  status: string | null;
}

export interface HistoryRow {
  em: string;
  por_nome: string;
  evento: string | null;
  item: string | null;
  etapa_codigo: string | null;
  etapa_nome: string | null;
  resumo: string;
  valor_anterior: string | null;
  valor_novo: string | null;
  motivo: string | null;
  visita_id: string | null;
  pedido_id: string | null;
}

export interface AgendaSummary {
  hoje: number;
  proximas: number;
  atrasadas: number;
  no_titulo: number;
}

export interface AppointmentRow {
  visita_id: string;
  tipo: "INSTRUCAO" | "MEDICAO";
  inicio: string;
  dia: string;
  obra_hetmo: number;
  numero: string | number;
  versao: string | number | null;
  cliente: string;
  endereco: string | null;
  contato_cliente: string | null;
  empresa_nome: string;
  participantes: string[] | string | null;
  observacao: string | null;
  estado: "agendada" | "atrasada" | "executada";
  pedido_id: string | null;
  pedido_tipo: "REMARCAR" | "CANCELAR" | null;
  pedido_status: "PENDENTE" | "NEGADA" | null;
  pedido_novo_inicio: string | null;
  pedido_justificativa: string | null;
  pedido_motivo_decisao: string | null;
  pedido_decidido_em: string | null;
}

export interface CalendarDay {
  dia: string;
  total: number;
  atrasadas: number;
  agendadas: number;
  executadas: number;
}

export interface ChangeRequest {
  pedido_id: string;
  visita_id: string;
  visita_tipo: "INSTRUCAO" | "MEDICAO";
  tipo_pedido: "REMARCAR" | "CANCELAR";
  obra_hetmo: number;
  numero: string | number;
  versao: string | number | null;
  cliente: string;
  empresa_nome: string;
  participantes: { usuario_id: string; nome: string }[] | null;
  solicitado_por_nome: string;
  solicitado_em: string;
  inicio_atual: string;
  novo_inicio: string | null;
  justificativa: string;
}

export interface StageCounter {
  etapa_codigo: string | null;
  nome: string;
  ordem: number;
  n_obras: number;
}

export interface VisitUser {
  usuario_id: string;
  nome: string;
  email: string;
  funcao: string;
  empresas: string[];
}

export type MedicaoVisitaStatus =
  | "AGUARDANDO_INSTRUCAO"
  | "PENDENTE"
  | "AGENDADA"
  | "ATRASADA"
  | "EXECUTADA"
  | "GARANTIDA";


export interface MedicaoDetail {
  medicao_status: MedicaoVisitaStatus;
  medicao_visita_id: string | null;
  medicao_inicio: string | null;
  medicao_participantes: string | null;
  medicao_pedido_id: string | null;
  medicao_garantida_data: string | null;
  medicao_garantida_justificativa: string | null;
  data_limite_entrega: string | null;
  medicao_concluida: boolean;
  pode_agir: boolean;
}

export interface PermissoesMedicao {
  pode_ver: boolean;
  pode_planejar: boolean;
  pode_associar_tipologia: boolean;
  pode_medir: boolean;
  pode_concluir: boolean;
}