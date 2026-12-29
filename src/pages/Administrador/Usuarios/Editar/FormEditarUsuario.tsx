import { useState } from 'react';
import { LoaderCircle } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AdminModal } from '@/components/AdminModal';
import { AcessoUsuarioFields } from '../AcessoUsuarioFields';
import {
  DadosBasicosUsuarioFields,
  type DadosBasicosUsuario,
} from '@/components/DadosBasicosUsuariosFields';
import type {
  DadosUsuarioAdmin,
  EditarUsuarioInput,
  EmpresaDisponivel,
  EtapaDisponivel,
  funcoes_disponiveis,
} from '../../../../types/admin.types';
import type { AcessoUsuarioState } from '@/types/acessousuario';
import { getErrorMessage } from '@/utils/obra/obra';
import { editarUsuario } from '../../AdmRpc';

interface FormEditarUsuarioProps {
  dados: DadosUsuarioAdmin;
  etapas: EtapaDisponivel[];
  empresas: EmpresaDisponivel[];
  funcoes: funcoes_disponiveis[];
  onClose: () => void;
}

export function FormEditarUsuario({
  dados,
  etapas,
  empresas,
  funcoes,
  onClose,
}: FormEditarUsuarioProps) {
  const empresasParaEdicao = [
    ...empresas,
    ...dados.empresas
      .filter(
        (empresa) =>
          !empresas.some((disponivel) => disponivel.codigo_hetmo === empresa.codigo_hetmo),
      )
      .map((empresa) => ({ ...empresa, cnpj: null, ativa: false, n_usuarios: 0 })),
  ];

  const [basico, setBasico] = useState<DadosBasicosUsuario>({
    nome: dados.nome,
    email: dados.email,
    telefone: dados.telefone ?? '',
    situacao: dados.ativo ? 'ativo' : 'inativo',
  });

  const [coordAlterada, setCoordAlterada] = useState(false);

  const [acesso, setAcesso] = useState<AcessoUsuarioState>(() => ({
    funcao:
      funcoes.find((item) => item.codigo === dados.funcao || item.nome === dados.funcao)?.codigo ??
      dados.funcao,
    master: dados.master,
    acessoAdmin: dados.acesso_admin,
    decidePedidos: dados.decide_pedidos,
    coord: dados.coord ?? false,
    empresasSelecionadas: dados.master
      ? empresasParaEdicao.map((empresa) => empresa.codigo_hetmo)
      : dados.empresas.map((empresa) => empresa.codigo_hetmo),
    etapasCompleto: dados.master ? etapas.map((etapa) => etapa.codigo) : dados.etapas_completo,
    etapasConsulta: dados.master ? [] : dados.etapas_consulta,
  }));

  const atualizarBasico = (atualizacao: Partial<DadosBasicosUsuario>) => {
    setBasico((anterior) => ({ ...anterior, ...atualizacao }));
  };

  const atualizarAcesso = (atualizacao: Partial<AcessoUsuarioState>) => {
    if ('coord' in atualizacao) setCoordAlterada(true);
    setAcesso((anterior) => ({ ...anterior, ...atualizacao }));
  };

  const queryClient = useQueryClient();
  const editarMutation = useMutation({
    mutationFn: (input: EditarUsuarioInput) => editarUsuario(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'usuario', dados.id] });
    },
  });

  const salvando = editarMutation.isPending;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    editarMutation.mutate({
      id: dados.id,
      nome: basico.nome.trim(),
      email: basico.email.trim().toLowerCase(),
      telefone: basico.telefone === (dados.telefone ?? '') ? null : basico.telefone.trim(),
      ativo: basico.situacao === 'ativo',
      funcao: acesso.funcao,
      master: acesso.master,
      acesso_admin: acesso.master || acesso.acessoAdmin,
      decide_pedidos: acesso.master || acesso.decidePedidos,
      coord: coordAlterada ? acesso.coord : false,
      etapas_completo: acesso.etapasCompleto,
      etapas_consulta: acesso.etapasConsulta,
      empresas: acesso.master ? [] : acesso.empresasSelecionadas,
    });
  };

  return (
    <AdminModal
      title="Editar usuário"
      subtitle="Atualize os dados, função e permissões de acesso."
      onClose={onClose}
      disabled={salvando}
      success={
        editarMutation.isSuccess
          ? { title: 'Alterações salvas', message: 'Os dados do usuário foram atualizados.' }
          : undefined
      }
    >
      <form onSubmit={handleSubmit} className="px-7 py-5 space-y-5">
        <DadosBasicosUsuarioFields
          dados={basico}
          onChange={atualizarBasico}
          disabled={salvando}
        />

        <AcessoUsuarioFields
          funcoes={funcoes}
          etapas={etapas}
          empresas={empresasParaEdicao}
          acesso={acesso}
          onChange={atualizarAcesso}
          disabled={salvando}
        />

        {editarMutation.error && (
          <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
            {getErrorMessage(editarMutation.error)}
          </p>
        )}

        <footer className="flex justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={salvando}
            className="px-5 py-2.5 text-sm font-semibold text-slate-600 rounded-xl"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvando}
            className="flex items-center justify-center gap-2 min-w-40 px-5 py-2.5 bg-[#0052cc] text-white text-sm font-bold rounded-xl disabled:opacity-60"
          >
            {salvando && <LoaderCircle className="w-4 h-4 animate-spin" />}
            {salvando ? 'Salvando...' : 'Confirmar e Salvar'}
          </button>
        </footer>
      </form>
    </AdminModal>
  );
}
