import type { Usuario_Disponivel } from '../../../../types/admin.types';
import { getErrorMessage } from '@/utils/obra/obra';
import { AdminModal } from '@/components/AdminModal';
import { useModalEditarUsuario } from './useModalEditarUsuario';
import { FormEditarUsuario } from './FormEditarUsuario';

interface ModalEditarUsuarioProps {
  usuario: Usuario_Disponivel;
  onClose: () => void;
}

export function ModalEditarUsuario({ usuario, onClose }: ModalEditarUsuarioProps) {
  const { funcoes, etapas, empresas, dados, carregando, erro } =
  useModalEditarUsuario(usuario.id);

  if (carregando) {
    return (
      <AdminModal title="Editar usuário" onClose={onClose}>
        <div className="p-8 text-center text-sm text-slate-500">
          Carregando dados do usuário...
        </div>
      </AdminModal>
    );
  }

  if (erro || !dados) {
    return (
      <AdminModal title="Editar usuário" onClose={onClose}>
        <div className="p-7 space-y-4">
          <p role="alert" className="text-sm text-rose-700">
            {erro ? getErrorMessage(erro) : 'Não foi possível carregar o usuário.'}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-slate-600 rounded-xl"
          >
            Fechar
          </button>
        </div>
      </AdminModal>
    );
  }

  return (
    <FormEditarUsuario
      dados={dados}
      etapas={etapas}
      empresas={empresas}
      funcoes={funcoes}
      onClose={onClose}
    />
  );
}