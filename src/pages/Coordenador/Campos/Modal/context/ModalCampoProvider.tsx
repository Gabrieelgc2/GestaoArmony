import type { ReactNode } from 'react';
import type { CampoMedicao } from '@/types/coordenador.types';
import { ModalCampoContext } from './ModalCampoContext';
import { useModalCampo } from '../ModalCampoLogic';

interface ModalCampoProviderProps {
  campo: CampoMedicao | null;
  todosCampos: CampoMedicao[];
  onClose: () => void;
  onNotify?: (message: string) => void;
  children: ReactNode;
}

export function ModalCampoProvider({
  campo,
  todosCampos,
  onClose,
  onNotify,
  children,
}: ModalCampoProviderProps) {
  const state = useModalCampo({ campo, todosCampos, onClose, onNotify });
  return <ModalCampoContext.Provider value={state}>{children}</ModalCampoContext.Provider>;
}
