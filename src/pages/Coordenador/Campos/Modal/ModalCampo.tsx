import { SlidersHorizontal } from 'lucide-react';
import { AdminModal } from '@/components/AdminModal';
import type { CampoMedicao } from '@/types/coordenador.types';
import { CondicoesCampo } from './CondicoesCampo';
import { DadosCampo } from './DadosCampo';
import { useModalCampoContext } from './context/ModalCampoContext';
import { ModalCampoProvider } from './context/ModalCampoProvider';
import { RodapeModalCampo } from './RodapeModalCampo';

interface ModalCampoProps {
  campo: CampoMedicao | null;
  todosCampos: CampoMedicao[];
  onClose: () => void;
  onNotify?: (message: string) => void;
}

function ConteudoModalCampo(){
  const state = useModalCampoContext();

  return (
    <AdminModal
      title={state.isNovo ? 'Novo campo' : `Editar campo: ${state.campo?.rotulo}`}
      icon={<SlidersHorizontal className="w-5 h-5" />}
      maxWidthClass="max-w-2xl"
      onClose={state.onClose}
      disabled={state.pending || state.togglePending}
    >
      <form onSubmit={state.handleSubmit} className="px-7 py-5 space-y-4">
        <DadosCampo />
        <CondicoesCampo />

        {state.erro && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
          >
            {state.erro}
          </p>
        )}

        <RodapeModalCampo />
      </form>
    </AdminModal>
  );
}

export function ModalCampo({
  campo,
  todosCampos,
  onClose,
  onNotify,
}: ModalCampoProps) {
  return (
    <ModalCampoProvider
      campo={campo}
      todosCampos={todosCampos}
      onClose={onClose}
      onNotify={onNotify}
    >
      <ConteudoModalCampo />
    </ModalCampoProvider>
  );
}
