import { useQuery } from '@tanstack/react-query';
import { Building2, Users } from 'lucide-react';
import { TabNavigation, type NavTab } from '@/components/TabsCount';
import type { AdminTab } from '../../../types/navTab';
import {
    FILTROS_USUARIOS_INICIAIS,
} from "../../../types/admin.types"

import {
  carregarEmpresas,
  carregarUsuarios,
} from '../AdmRpc';


interface AdminNavTabProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  signOut: () => void;
  isLoggingOut: boolean;
}

export function AdminNavTab({
  activeTab,
  onTabChange,
  signOut,
  isLoggingOut,
}: AdminNavTabProps) {
  const { data: totalEmpresas = 0 } = useQuery({
    queryKey: ['admin', 'empresas'],
    queryFn: carregarEmpresas,
    select: (empresas) => empresas.length,
  });

  const { data: totalUsuarios = 0 } = useQuery({
    queryKey: ['admin', 'usuarios', FILTROS_USUARIOS_INICIAIS],
    queryFn: () => carregarUsuarios(FILTROS_USUARIOS_INICIAIS),
    select: (usuarios) => usuarios.length,
  });

  const tabs: NavTab<AdminTab>[] = [
    { id: 'empresas', label: 'Empresas', icon: Building2, count: totalEmpresas },
    { id: 'usuarios', label: 'Usuários', icon: Users, count: totalUsuarios },
  ];

  return (
    <TabNavigation
      activeTab={activeTab}
      onTabChange={onTabChange}
      tabs={tabs}
      signOut={signOut}
      isLoggingOut={isLoggingOut}
    />
  );
}