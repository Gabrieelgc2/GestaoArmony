export type CampoTipo = 'int' | 'dec' | 'sel' | 'bool' | 'txt' | 'folha' | 'foto';

export type SeModo = 'todas' | 'qualquer';

export type CondicaoOperador = '=' | '≠' | '≥' | '≤' | '>' | '<';

export interface CondicaoCampo {
  c: string;
  op: CondicaoOperador;
  v: string;
}

export interface DadoHetmo {
  codigo: 'h_vidro' | 'h_folhas';
  rotulo: string;
  rotuloCurto: string;
  tipo: 'sel' | 'num';
  opcoes?: string[];
}

export const DADOS_HETMO: DadoHetmo[] = [
  {
    codigo: 'h_vidro',
    rotulo: 'A esquadria tem vidro? (vem do Hetmo)',
    rotuloCurto: 'A esquadria tem vidro?',
    tipo: 'sel',
    opcoes: ['Sim', 'Não'],
  },
  {
    codigo: 'h_folhas',
    rotulo: 'Nº de folhas do item (vem do Hetmo)',
    rotuloCurto: 'Nº de folhas do item',
    tipo: 'num',
  },
];

export const TIPOS_CAMPO_LABEL: Record<CampoTipo, string> = {
  int: 'Número inteiro',
  dec: 'Número decimal',
  sel: 'Escolha de uma opção',
  bool: 'Sim / Não',
  txt: 'Texto',
  folha: 'Folha (1ª, 2ª...)',
  foto: 'Foto',
};

export interface CampoMedicao {
  codigo: string;
  rotulo: string;
  tipo: CampoTipo;
  unidade: string | null;
  opcoes: string[] | null;
  se_modo: SeModo;
  condicoes: CondicaoCampo[];
  ativo: boolean;
  n_tipologias: number;
  de_fabrica?: boolean;
  fabrica?: boolean;
}

export interface SalvarCampoInput {
  codigo: string;
  rotulo: string;
  tipo: CampoTipo;
  unidade: string | null;
  opcoes: string[] | null;
  se_modo: SeModo;
  condicoes: CondicaoCampo[];
  ativo: boolean;
}

export interface TipologiaMedicao {
  id: string;
  codigo: string;
  nome: string;
  ativa: boolean;
  versao_publicada: number | null;
  precisa_publicar: boolean;
  n_campos: number;
  n_itens: number;
}

export interface CampoFormulario {
  c: string;
  obrig: boolean;
  padrao: string;
}

export interface DefinicaoCampoFormulario {
  rotulo: string;
  tipo: CampoTipo;
  unidade: string | null;
  opcoes: string[] | null;
  se_modo: SeModo;
  condicoes: CondicaoCampo[];
}

export interface FormularioTipologia {
  id: string;
  nome: string;
  ativa: boolean;
  versao_publicada: number | null;
  precisa_publicar: boolean;
  usa_padrao: boolean;
  campos: CampoFormulario[];
  definicoes: Record<string, DefinicaoCampoFormulario>;
}

export type SituacaoMedicaoFiltro = 'EM_ANDAMENTO' | 'CONCLUIDA' | 'TODAS';

export interface ObraCoordenacao {
  obra_hetmo: number;
  numero: string | null;
  versao: string | number | null;
  cliente: string;
  empresa_codigo: number;
  empresa_nome: string;
  situacao_medicao: string;
  n_itens: number;
  n_unidades: number;
  n_sem_tipologia: number;
  unidades_medidas: number;
}

export interface ObraItensTipologias {
  obra_hetmo: number;
  numero: string | number | null;
  versao: string | number | null;
}

export interface ObrasCoordenacaoFiltros {
  empresa?: string | null;
  soSemTipologia?: boolean;
  cliente?: string | null;
  numero?: string | null;
  situacaoMedicao?: SituacaoMedicaoFiltro;
  limite?: number;
  deslocamento?: number;
}

export interface ItemCoordenacao {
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
  origem: 'COORDENACAO' | 'MEDIDOR' | null;
  travada: boolean;
}

export const OBRAS_COORDENACAO_PAGE_SIZE = 50;
