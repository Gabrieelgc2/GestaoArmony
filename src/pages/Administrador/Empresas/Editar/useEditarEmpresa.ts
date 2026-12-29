import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { EmpresaDisponivel, UsuarioAssociado } from '@/types/admin.types';
import {
  associarUsuarioEmpresa,
  atualizarEmpresa,
  carregarUsuariosDaEmpresa,
  carregarUsuariosDisponiveis,
  removerUsuarioEmpresa,
} from '../../AdmRpc';

export function useEditarEmpresa(codigoHetmo: number, onSaveSuccess?: () => void) {
  const queryClient = useQueryClient();
  const invalidarAdmin = () => queryClient.invalidateQueries({ queryKey: ['admin'] });

  const disponiveisQuery = useQuery({
    queryKey: ['admin', 'empresa', codigoHetmo, 'disponiveis'],
    queryFn: () => carregarUsuariosDisponiveis(codigoHetmo),
  });

  const associadosQuery = useQuery({
    queryKey: ['admin', 'empresa', codigoHetmo, 'associados'],
    queryFn: () => carregarUsuariosDaEmpresa(codigoHetmo),
  });

  const saveMutation = useMutation({
    mutationFn: (empresaAtualizada: EmpresaDisponivel) => atualizarEmpresa(empresaAtualizada),
    onSuccess: async () => {
      await invalidarAdmin();
      onSaveSuccess?.();
    },
  });

  const addUserMutation = useMutation({
    mutationFn: (usuarioId: string) => associarUsuarioEmpresa(usuarioId, codigoHetmo),
    onSuccess: invalidarAdmin,
  });

  const removeUserMutation = useMutation({
    mutationFn: async (usuario: UsuarioAssociado) => {
      let resultado = await removerUsuarioEmpresa(usuario.id, codigoHetmo);
      if (resultado === 'removido' || resultado === 'nao_associado') return;
      if (resultado === 'ultima_empresa' || resultado === 'tem_visitas_agendadas') {
        const aviso =
          resultado === 'ultima_empresa'
            ? `${usuario.nome} ficará sem empresa associada e poderá perder acesso às obras. Deseja remover mesmo assim?`
            : `${usuario.nome} tem visitas de medição agendadas nesta empresa. As visitas permanecerão e precisarão ser reatribuídas. Deseja remover mesmo assim?`;
        if (!window.confirm(aviso)) return;
        resultado = await removerUsuarioEmpresa(usuario.id, codigoHetmo, true);
        if (resultado === 'ultima_empresa' || resultado === 'tem_visitas_agendadas') {
          throw new Error(
            'A associação ainda não foi removida. A regra do banco continua impedindo a operação.',
          );
        }
      }
    },
    onSuccess: invalidarAdmin,
  });

  return {
    usuariosDisponiveis: disponiveisQuery.data ?? [],
    usuariosAssociados: associadosQuery.data ?? [],
    associationsLoading: disponiveisQuery.isLoading || associadosQuery.isLoading,
    alterandoAssociacoes: addUserMutation.isPending || removeUserMutation.isPending,
    adicionando: addUserMutation.isPending,
    salvando: saveMutation.isPending,
    erroAtual:
      saveMutation.error ||
      addUserMutation.error ||
      removeUserMutation.error ||
      disponiveisQuery.error ||
      associadosQuery.error,
    salvarEmpresa: saveMutation.mutate,
    adicionarUsuario: addUserMutation.mutateAsync,
    removerUsuario: removeUserMutation.mutate,
  };
}
