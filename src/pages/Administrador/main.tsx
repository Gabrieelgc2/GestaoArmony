import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { EmpresaDisponivel, Usuario_Disponivel } from '../../types/admin.types';
import type { AdminTab } from '../../types/navTab';
import { VipHeader } from '@/components/VipHeader';
import { useAuth } from '@/hooks/useAuth';
import { AdminNavTab } from './Empresas/AdminNavTab';
import { EmpresasTable } from './Empresas/EmpresasTable';
import { ModalEditarEmpresa } from './Empresas/Editar/ModalEditarEmpresa';
import { UsuariosTable } from './Usuarios/UsuariosTable';
import { ModalUsuario } from './Usuarios/ModalUsuario';
import { ModalEditarUsuario } from './Usuarios/Editar/ModalEditarUsuario';

export function AdministracaoPage() {
  const navigate = useNavigate();
  const { signOut, isLoggingOut } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('empresas');
  const [empresaEmEdicao, setEmpresaEmEdicao] = useState<EmpresaDisponivel | null>(null);
  const [modalNovoUsuarioAberto, setModalNovoUsuarioAberto] = useState(false);
  const [usuarioEmEdicao, setUsuarioEmEdicao] = useState<Usuario_Disponivel | null>(null);

  return (
    <div className="relative min-h-screen px-6 py-8 md:px-12 md:py-10">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-linear-to-b from-white via-white/90 to-transparent" />
      <div className="relative z-10 max-w-7xl mx-auto">
        <VipHeader headerTitle="Administração" userName="Administrador" />

        <AdminNavTab
          activeTab={activeTab}
          onTabChange={setActiveTab}
          signOut={signOut}
          isLoggingOut={isLoggingOut}
        />

        <button
          type="button"
          className="mb-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-sm font-semibold text-blue-700 shadow-sm backdrop-blur-sm"
          onClick={() => navigate(-1)}
        >
          ← Voltar ao portal
        </button>

        <main>
          {activeTab === 'empresas' && (
            <EmpresasTable onEditarEmpresa={setEmpresaEmEdicao} />
          )}

          {activeTab === 'usuarios' && (
            <UsuariosTable
              onNovoUsuario={() => setModalNovoUsuarioAberto(true)}
              onEditarUsuario={setUsuarioEmEdicao}
            />
          )}
        </main>

        {empresaEmEdicao && (
          <ModalEditarEmpresa
            key={empresaEmEdicao.codigo_hetmo}
            empresa={empresaEmEdicao}
            onClose={() => setEmpresaEmEdicao(null)}
          />
        )}

        {modalNovoUsuarioAberto && (
          <ModalUsuario onClose={() => setModalNovoUsuarioAberto(false)} />
        )}

        {usuarioEmEdicao && (
          <ModalEditarUsuario
            key={usuarioEmEdicao.id}
            usuario={usuarioEmEdicao}
            onClose={() => setUsuarioEmEdicao(null)}
          />
        )}
      </div>
    </div>
  );
}