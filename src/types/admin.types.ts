export const FILTROS_USUARIOS_INICIAIS = {
  busca: null,
  funcao: null,
  empresa: null,
  ativo: null,
};

export type FiltrosUsuario = {
  busca: string | null;
  funcao: string | null;
  empresa: number | null;
  ativo: boolean | null;
};

export interface UsuarioEmpresaVinculo {
    criado_em: string;
    empresa_codigo_hetmo: number;
    usuario_id: string;
}

export interface Empresa_Usuario {
    nome: string;
    cidade: string | null;
    codigo_hetmo: number;
    cnpj: string | null;
    ativa: boolean;
    usuario_empresa: UsuarioEmpresaVinculo[];
}

export interface funcoes_disponiveis{
    codigo: string;
    nome: string;
}

export interface EtapaDisponivel {
    codigo: string;
    nome: string;
    ordem: number;
}

export interface EmpresaDisponivel {
    codigo_hetmo: number;
    nome: string;
    cnpj: string | null;
    cidade: string | null;
    ativa: boolean;
    n_usuarios: number;
}

export interface Usuario_Disponivel {
    id: string;
    nome: string;
    email: string;
    telefone: string | null;
    ativo: boolean;
    funcao_codigo: string;
    funcao: string;
    master: boolean;
    acesso_admin: boolean;
    decide_pedidos: boolean;
    todas_empresas: boolean;
    empresas: { codigo_hetmo: number; nome: string }[];
    etapas_completo: string[];
    etapas_consulta: string[];
    sigla: string;
    situacao: 'Ativo' | 'Inativo';
}

export interface DadosUsuarioAdmin {
    id: string;
    nome: string;
    email: string;
    telefone: string | null;
    ativo: boolean;
    funcao: string;
    master: boolean;
    acesso_admin: boolean;
    decide_pedidos: boolean;
    coord?: boolean;
    etapas_completo: string[];
    etapas_consulta: string[];
    empresas: { codigo_hetmo: number; nome: string; cidade: string | null }[];
}

export interface UsuarioElegivel {
    id: string;
    nome: string;
    email: string;
}

export interface UsuarioAssociado extends UsuarioElegivel {
    ativo: boolean;
    associado_em: string;
}

export interface NovoUsuarioInput {
    nome: string;
    email: string;
    telefone: string | null;
    senha: string;
    ativo: boolean;
    funcao: string;
    master: boolean;
    acesso_admin: boolean;
    decide_pedidos: boolean;
    coord: boolean;
    etapas_completo: string[];
    etapas_consulta: string[];
    empresas: number[];
}

export interface EditarUsuarioInput {
  id: string;
  nome: string;
  coord: boolean | null;
  email: string;
  telefone: string | null;
  ativo: boolean;
  funcao: string;
  master: boolean;
  acesso_admin: boolean;
  decide_pedidos: boolean;
  etapas_completo: string[];
  etapas_consulta: string[];
  empresas: number[];
}

export type ResultadoSalvarUsuario = 'criado' | 'atualizado';
export type ResultadoEditarUsuario = 'atualizado';
export const PAGE_SIZE = 10