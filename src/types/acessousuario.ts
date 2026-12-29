import type { EmpresaDisponivel, EtapaDisponivel, funcoes_disponiveis } from "./admin.types";

export interface AcessoUsuarioState {
  funcao: string;
  master: boolean;
  acessoAdmin: boolean;
  decidePedidos: boolean;
  coord: boolean;
  empresasSelecionadas: number[];
  etapasCompleto: string[];
  etapasConsulta: string[];
}

export interface AcessoUsuarioFieldsProps {
  funcoes: funcoes_disponiveis[];
  etapas: EtapaDisponivel[];
  empresas: EmpresaDisponivel[];
  acesso: AcessoUsuarioState;
  onChange: (atualizacao: Partial<AcessoUsuarioState>) => void;
  disabled?: boolean;
}
