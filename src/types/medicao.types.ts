export type AbaMedicao = 'medir' | 'itens' | 'medido';

export type OrigemTipologia = 'COORDENACAO' | 'MEDIDOR';

export type TipoCampoMedicao =
  | 'int'
  | 'dec'
  | 'sel'
  | 'bool'
  | 'txt'
  | 'folha'
  | 'foto';

export type OperadorCondicao = '=' | '≠' | '≥' | '≤' | '>' | '<';

export interface CondicaoCampo {
  c: string;
  op: OperadorCondicao;
  v: string;
}

export interface DefinicaoCampoMedicao {
  rotulo: string;
  tipo: TipoCampoMedicao;
  unidade?: string | null;
  opcoes?: string[] | null;
  se_modo?: 'todas' | 'qualquer' | null;
  condicoes?: CondicaoCampo[] | null;
}

export interface CampoFormularioMedicao {
  c: string;
  obrig: boolean;
  padrao: string;
}

export interface FormularioTipologiaMedicao {
  id: string;
  nome: string;
  ativa: boolean;
  versao_publicada: number | null;
  precisa_publicar: boolean;
  usa_padrao: boolean;
  campos: CampoFormularioMedicao[];
  definicoes: Record<string, DefinicaoCampoMedicao>;
}

export interface UnidadeMedirResumo {
  indice: number;
  codigo: string;
  medida: boolean;
  unidade_id: string | null;
  por: string | null;
  em: string | null;
  repetida_de: string | null;
  n_fotos: number;
}

export interface ItemMedir {
  hetmo_linha: number;
  ordem: number;
  modelo: string | null;
  posicao: string | null;
  descricao: string | null;
  quantidade: number;
  folhas: number | null;
  tem_vidro: boolean | null;
  tipologia_id: string | null;
  tipologia_nome: string | null;
  origem: OrigemTipologia | null;
  travada: boolean;
  n_medidas: number;
  unidades: UnidadeMedirResumo[];
}

export interface SalvarUnidadeInput {
  id: string; // UUID gerado no aparelho
  linha: number;
  indice: number;
  respostas: Record<string, string>;
  repetidaDe?: string | null;
}

export interface SalvarUnidadeResultado {
  unidade_id: string;
  codigo: string;
  versao_formulario: number;
  respostas: Record<string, string>;
}

export interface ConfirmarExecucaoResultado {
  estado: 'parcial' | 'total';
  n_medidas: number;
  n_total: number;
  n_novas: number;
}

export interface FotoRelatorio {
  id: string;
  caminho: string;
}

export interface LinhaRelatorioMedicao {
  item_codigo: string;
  descricao: string | null;
  posicao: string | null;
  tipologia_nome: string | null;
  versao_formulario: number;
  unidade_id: string;
  indice: number;
  codigo: string;
  campos: CampoFormularioMedicao[];
  respostas: Record<string, string>;
  definicoes: Record<string, DefinicaoCampoMedicao>;
  repetida_de: string | null;
  medida_por: string | null;
  medida_em: string | null;
  fotos: FotoRelatorio[];
}

export interface GrupoRelatorioMedicao {
  chave: string;
  item_codigo: string;
  tipologia_nome: string | null;
  versao_formulario: number;
  unidades: LinhaRelatorioMedicao[];
}