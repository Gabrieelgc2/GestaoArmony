import { useQuery } from '@tanstack/react-query';
import { Construction, Form, Ruler } from 'lucide-react';
import { TabNavigation, type NavTab } from '@/components/TabsCount';
import type { CoordenadorTab } from '@/types/navTab';
import { OBRAS_COORDENACAO_PAGE_SIZE } from '@/types/coordenador.types';
import {
  carregarCamposMedicao,
  carregarObrasCoordenacao,
  carregarTipologiasMedicao,
} from './CoordenadorRpc';

interface CoordenadorNavTabProps {
  activeTab: CoordenadorTab;
  onTabChange: (tab: CoordenadorTab) => void;
  signOut: () => void;
  isLoggingOut: boolean;
}

const FILTROS_CONTADOR_OBRAS = {
  empresa: null,
  soSemTipologia: false,
  cliente: null,
  numero: null,
  situacaoMedicao: 'EM_ANDAMENTO' as const,
  limite: OBRAS_COORDENACAO_PAGE_SIZE,
  deslocamento: 0,
};

export function CoordenadorNavTab({
  activeTab,
  onTabChange,
  signOut,
  isLoggingOut,
}: CoordenadorNavTabProps) {
  const { data: totalObras = 0 } = useQuery({
    queryKey: ['coordenador', 'obras', FILTROS_CONTADOR_OBRAS],
    queryFn: () => carregarObrasCoordenacao(FILTROS_CONTADOR_OBRAS),
    select: (obras) => obras.length,
  });

  const { data: totalTipologias = 0 } = useQuery({
    queryKey: ['coordenador', 'tipologias', false],
    queryFn: () => carregarTipologiasMedicao(false),
    select: (tipologias) => tipologias.length,
  });

  const { data: totalCampos = 0 } = useQuery({
    queryKey: ['coordenador', 'campos', true],
    queryFn: () => carregarCamposMedicao(true),
    select: (campos) => campos.length,
  });

  const tabs: NavTab<CoordenadorTab>[] = [
    { id: 'Obras', label: 'Obras', icon: Construction, count: totalObras },
    { id: 'Tipologias', label: 'Tipologias', icon: Form, count: totalTipologias },
    { id: 'Campos', label: 'Campos', icon: Ruler, count: totalCampos },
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
