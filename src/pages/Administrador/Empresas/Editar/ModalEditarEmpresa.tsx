import React, { useState } from 'react';
import { FolderPlus, Info, X } from 'lucide-react';
import type { EmpresaDisponivel } from '../../../../types/admin.types';
import { getErrorMessage } from '@/utils/obra/obra';
import { AdminModal } from '@/components/AdminModal';
import { useEditarEmpresa } from './useEditarEmpresa';

interface ModalEditarEmpresaProps {
  empresa: EmpresaDisponivel;
  onClose: () => void;
}

export const ModalEditarEmpresa: React.FC<ModalEditarEmpresaProps> = ({
  empresa,
  onClose,
}) => {
  const [nome, setNome] = useState(empresa.nome);
  const [cnpj, setCnpj] = useState(empresa.cnpj || '');
  const [cidade, setCidade] = useState(empresa.cidade || '');
  const [ativa, setAtiva] = useState<boolean>(empresa.ativa);
  const [selectedUserToAdd, setSelectedUserToAdd] = useState('');

  const {
    usuariosDisponiveis,
    usuariosAssociados,
    associationsLoading,
    alterandoAssociacoes,
    adicionando,
    salvando,
    erroAtual,
    salvarEmpresa,
    adicionarUsuario,
    removerUsuario,
  } = useEditarEmpresa(empresa.codigo_hetmo, onClose);

  const handleAddUser = async () => {
    if (!selectedUserToAdd) return;
    await adicionarUsuario(selectedUserToAdd);
    setSelectedUserToAdd('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    salvarEmpresa({
      ...empresa,
      nome: nome.trim(),
      cnpj: cnpj.trim() || null,
      cidade: cidade.trim() || null,
      ativa,
    });
  };

  return (
    <AdminModal
      title={`Empresa: ${empresa.nome}`}
      icon={<FolderPlus className="w-5 h-5" />}
      maxWidthClass="max-w-lg"
      onClose={onClose}
      disabled={salvando}
    >
      <form onSubmit={handleSubmit} className="px-7 py-5 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Código do Hetmo <span className="text-slate-400 font-normal">(não editável)</span>
          </label>
          <input
            type="text"
            value={empresa.codigo_hetmo}
            disabled
            className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-600 text-sm font-semibold cursor-not-allowed"
          />
          <div className="flex items-start gap-2 mt-1.5 text-xs text-slate-500 leading-relaxed">
            <Info className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
            <span>
              Vem do Hetmo pelo webhook e não muda (as obras recebidas apontam para esse código). Se o
              Hetmo alterar o nome depois, o que está aqui prevalece.
            </span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Nome no Gestão Armony <span className="text-blue-600">*</span>
          </label>
          <input
            type="text"
            required
            autoComplete="off"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            disabled={salvando}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              CNPJ (opcional)
            </label>
            <input
              type="text"
              autoComplete="off"
              placeholder="Ex: 00.000.000/0001-00"
              value={cnpj}
              onChange={(e) => setCnpj(e.target.value)}
              disabled={salvando}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Cidade (opcional)
            </label>
            <input
              type="text"
              autoComplete="off"
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
              disabled={salvando}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Situação</label>
          <select
            value={String(ativa)}
            onChange={(e) => setAtiva(e.target.value === 'true')}
            disabled={salvando}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
          >
            <option value="true">Ativa</option>
            <option value="false">Inativa</option>
          </select>
        </div>

        <div className="pt-2">
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
            Usuários Associados ({usuariosAssociados.length})
          </label>

          {associationsLoading ? (
            <p className="text-xs text-slate-500 mb-2">Carregando associações...</p>
          ) : usuariosAssociados.length === 0 ? (
            <p className="text-xs text-slate-500 mb-2">Nenhum usuário associado.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {usuariosAssociados.map((usuario) => (
                <span
                  key={usuario.id}
                  className="inline-flex items-center gap-1.5 bg-blue-50 text-[#0052cc] px-2.5 py-1 rounded-lg text-xs font-semibold"
                >
                  {usuario.nome}
                  {!usuario.ativo && ' (inativo)'}
                  <button
                    type="button"
                    onClick={() => removerUsuario(usuario)}
                    disabled={alterandoAssociacoes}
                    title={`Remover ${usuario.nome}`}
                    className="hover:text-rose-600 disabled:opacity-50"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <select
              value={selectedUserToAdd}
              onChange={(e) => setSelectedUserToAdd(e.target.value)}
              disabled={associationsLoading || alterandoAssociacoes}
              className="grow px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            >
              <option value="">Escolha um usuário...</option>
              {usuariosDisponiveis.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nome}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void handleAddUser()}
              disabled={!selectedUserToAdd || associationsLoading || alterandoAssociacoes}
              className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              {adicionando ? 'Adicionando...' : 'Adicionar'}
            </button>
          </div>
        </div>

        {erroAtual && (
          <p role="alert" className="text-xs font-medium text-rose-600">
            {getErrorMessage(erroAtual)}
          </p>
        )}

        <footer className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={salvando}
            className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-800 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvando}
            className="px-6 py-2.5 bg-[#0052cc] hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-60"
          >
            {salvando ? 'Salvando...' : 'Confirmar e Salvar'}
          </button>
        </footer>
      </form>
    </AdminModal>
  );
};