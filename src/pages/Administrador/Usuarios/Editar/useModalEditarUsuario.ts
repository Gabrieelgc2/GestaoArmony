import { useQuery } from '@tanstack/react-query';
import {
  carregarDadosUsuario,
  carregarEmpresas,
  carregarEtapasDisponiveis,
  carregarFuncoesDisponiveis,
} from '../../AdmRpc';

export function useModalEditarUsuario(usuarioId: string) {
  const funcoesQuery = useQuery({
    queryKey: ['admin', 'funcoes'],
    queryFn: carregarFuncoesDisponiveis,
  });

  const etapasQuery = useQuery({
    queryKey: ['admin', 'etapas'],
    queryFn: carregarEtapasDisponiveis,
  });

  const empresasQuery = useQuery({
    queryKey: ['admin', 'empresas'],
    queryFn: carregarEmpresas,
  });

  const usuarioQuery = useQuery({
    queryKey: ['admin', 'usuario', usuarioId],
    queryFn: () => carregarDadosUsuario(usuarioId),
  });

  return {
    funcoes: funcoesQuery.data ?? [],
    etapas: etapasQuery.data ?? [],
    empresas: empresasQuery.data ?? [],
    dados: usuarioQuery.data,
    carregando:
      funcoesQuery.isLoading ||
      etapasQuery.isLoading ||
      empresasQuery.isLoading ||
      usuarioQuery.isLoading,
    erro:
      funcoesQuery.error ||
      etapasQuery.error ||
      empresasQuery.error ||
      usuarioQuery.error,
  };
}
