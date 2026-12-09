import type { EmpresaDisponivel, EtapaDisponivel, funcoes_disponiveis } from "./admin.types";

export type AcessoUsuarioFieldsProps = {
  funcoes: funcoes_disponiveis[];
  etapas: EtapaDisponivel[];
  empresas: EmpresaDisponivel[];
  funcao: string;
  setFuncao: (value: string) => void;
  master: boolean;
  setMaster: (value: boolean) => void;
  acessoAdmin: boolean;
  setAcessoAdmin: (value: boolean) => void;
  decidePedidos: boolean;
  setDecidePedidos: (value: boolean) => void;
  coord: boolean;
  setCoord: (value: boolean) => void;
  empresasSelecionadas: number[];
  setEmpresasSelecionadas: (value: number[]) => void;
  etapasCompleto: string[];
  etapasConsulta: string[];
  setEtapasCompleto: (value: string[]) => void;
  setEtapasConsulta: (value: string[]) => void;
  disabled: boolean;
};