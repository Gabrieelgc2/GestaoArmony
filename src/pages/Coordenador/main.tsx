import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { VipHeader } from '@/components/VipHeader';
import { useAuth } from '@/hooks/useAuth';
import { MedicaoProvider, useMedicao } from '@/components/medicao/MedicaoProvider';
import { ModalMedicao } from '@/components/medicao/ModalMedicao';
import type { ObraCoordenacao } from '@/types/coordenador.types';
import type { AbaMedicao } from '@/types/medicao.types';
import type { CoordenadorTab } from '@/types/navTab';
import { CoordenadorNavTab } from './CoordenadorNavTab';
import { ObrasTable } from './ObrasTable';
import { TipologiasTab } from './Tipologias/TipologiasTab';
import { CamposTab } from './Campos/CamposTab';

function CoordenadorPageContent() {
  const navigate = useNavigate();
  const { signOut, isLoggingOut } = useAuth();
  const { abrirMedicao } = useMedicao();

  const [activeTab, setActiveTab] = useState<CoordenadorTab>('Obras');
  const [obraSelecionada, setObraSelecionada] = useState<ObraCoordenacao | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToastMsg(message);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const handleAbrirObra = useCallback(
    (obra: ObraCoordenacao, abaInicial: AbaMedicao = 'itens') => {
      setObraSelecionada(obra);
      abrirMedicao(obra.obra_hetmo, abaInicial);
    },
    [abrirMedicao],
  );

  return (
    <div className="relative min-h-screen px-6 py-8 md:px-12 md:py-10">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-linear-to-b from-white via-white/90 to-transparent" />
      <div className="relative z-10 max-w-7xl mx-auto">
        <VipHeader headerTitle="Coordenação técnica" userName="Coordenador" />

        <CoordenadorNavTab
          activeTab={activeTab}
          onTabChange={setActiveTab}
          signOut={signOut}
          isLoggingOut={isLoggingOut}
        />

        <button
          type="button"
          className="mb-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-sm font-semibold text-blue-700 shadow-sm backdrop-blur-sm"
          onClick={() => navigate(-1)}
        >
          ← Voltar ao portal
        </button>

        <main>
          {activeTab === 'Obras' && (
            <ObrasTable
              onEditarObra={(obra) => handleAbrirObra(obra, 'itens')}
            />
          )}

          {activeTab === 'Tipologias' && (
            <TipologiasTab onNotify={notify} />
          )}

          {activeTab === 'Campos' && (
            <CamposTab onNotify={notify} />
          )}
        </main>

        <ModalMedicao
          obraNumero={obraSelecionada?.numero}
          cliente={obraSelecionada?.cliente}
          empresa={obraSelecionada?.empresa_nome}
          obraItensTipologias={obraSelecionada}
          podeVer
          podeCoordenar
          podeMedir
          onNotify={notify}
        />

        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-60 rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white shadow-lg max-w-[92vw] text-center"
          >
            {toastMsg}
          </div>
        )}
      </div>
    </div>
  );
}

export function CoordenadorPage() {
  return (
    <MedicaoProvider>
      <CoordenadorPageContent />
    </MedicaoProvider>
  );
}
