import React, { useState } from 'react';
import { LoaderCircle } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NovoUsuarioInput } from '../../../types/admin.types';
import type { AcessoUsuarioState } from '@/types/acessousuario';
import {
  carregarEmpresas,
  carregarEtapasDisponiveis,
  carregarFuncoesDisponiveis,
  salvarNovoUsuario,
} from '../AdmRpc';
import { getErrorMessage } from '@/utils/obra/obra';
import { AdminModal } from '@/components/AdminModal';
import { AcessoUsuarioFields } from './AcessoUsuarioFields';
import {
  DadosBasicosUsuarioFields,
  type DadosBasicosUsuario,
} from '@/components/DadosBasicosUsuariosFields';

interface ModalUsuarioProps {
  onClose: () => void;
}

export function ModalUsuario({ onClose }: ModalUsuarioProps) {
  const [basico, setBasico] = useState<DadosBasicosUsuario>({
    nome: '',
    email: '',
    telefone: '',
    senha: '',
    situacao: '',
  });

  const [acesso, setAcesso] = useState<AcessoUsuarioState>({
    funcao: '',
    master: false,
    acessoAdmin: false,
    decidePedidos: false,
    coord: false,
    empresasSelecionadas: [],
    etapasCompleto: [],
    etapasConsulta: [],
  });

  const atualizarBasico = (atualizacao: Partial<DadosBasicosUsuario>) => {
    setBasico((anterior) => ({ ...anterior, ...atualizacao }));
  };

  const atualizarAcesso = (atualizacao: Partial<AcessoUsuarioState>) => {
    setAcesso((anterior) => ({ ...anterior, ...atualizacao }));
  };

  const queryClient = useQueryClient();
  const salvarMutation = useMutation({
    mutationFn: (usuario: NovoUsuarioInput) => salvarNovoUsuario(usuario),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  });

  const { data: funcoes, isLoading: loadingFuncoes, error: funcoesError } = useQuery({
    queryKey: ['admin', 'funcoes'],
    queryFn: carregarFuncoesDisponiveis,
  });

  const { data: etapas, isLoading: loadingEtapas, error: etapasError } = useQuery({
    queryKey: ['admin', 'etapas'],
    queryFn: carregarEtapasDisponiveis,
  });

  const { data: empresas, isLoading: loadingEmpresas, error: empresasError } = useQuery({
    queryKey: ['admin', 'empresas'],
    queryFn: carregarEmpresas,
  });

  const carregandoDados = loadingEmpresas || loadingEtapas || loadingFuncoes;
  const erroOpcoes = empresasError || etapasError || funcoesError;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    salvarMutation.mutate({
      nome: basico.nome.trim(),
      email: basico.email.trim().toLowerCase(),
      telefone: basico.telefone.trim() || null,
      senha: basico.senha ?? '',
      ativo: basico.situacao === 'ativo',
      funcao: acesso.funcao,
      master: acesso.master,
      acesso_admin: acesso.master || acesso.acessoAdmin,
      decide_pedidos: acesso.master || acesso.decidePedidos,
      coord: acesso.master || acesso.coord,
      etapas_completo: acesso.etapasCompleto,
      etapas_consulta: acesso.etapasConsulta,
      empresas: acesso.empresasSelecionadas,
    });
  }

  return (
    <AdminModal
      title="Cadastrar usuário"
      subtitle="Informe os dados, função e permissões de acesso."
      onClose={onClose}
      disabled={salvarMutation.isPending}
      success={
        salvarMutation.isSuccess
          ? { title: 'Tudo confirmado', message: 'O usuário foi cadastrado com sucesso.' }
          : undefined
      }
    >
      <form onSubmit={handleSubmit} className="px-7 py-5 space-y-5">
        <DadosBasicosUsuarioFields
          dados={basico}
          onChange={atualizarBasico}
          disabled={salvarMutation.isPending}
          isCadastro
        />

        {carregandoDados ? (
          <p className="text-sm text-slate-500">Carregando opções do usuário...</p>
        ) : erroOpcoes ? (
          <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
            {getErrorMessage(erroOpcoes)}
          </p>
        ) : (
          <AcessoUsuarioFields
            funcoes={funcoes ?? []}
            etapas={etapas ?? []}
            empresas={empresas ?? []}
            acesso={acesso}
            onChange={atualizarAcesso}
            disabled={salvarMutation.isPending}
          />
        )}

        {salvarMutation.error && (
          <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
            {getErrorMessage(salvarMutation.error)}
          </p>
        )}

        <footer className="flex justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={salvarMutation.isPending}
            className="px-5 py-2.5 text-sm font-semibold text-slate-600 rounded-xl"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvarMutation.isPending || carregandoDados || Boolean(erroOpcoes)}
            className="flex items-center justify-center gap-2 min-w-40 px-5 py-2.5 bg-[#0052cc] text-white text-sm font-bold rounded-xl disabled:opacity-60"
          >
            {salvarMutation.isPending && <LoaderCircle className="w-4 h-4 animate-spin" />}
            {salvarMutation.isPending ? 'Salvando...' : 'Confirmar e salvar'}
          </button>
        </footer>
      </form>
    </AdminModal>
  );
}