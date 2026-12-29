import { createContext, useContext } from 'react';
import { useModalCampo } from '../ModalCampoLogic';

export type ModalCampoState = ReturnType<typeof useModalCampo>;

export const ModalCampoContext = createContext<ModalCampoState | null>(null);

export function useModalCampoContext(): ModalCampoState {
  const state = useContext(ModalCampoContext);
  if (!state) {
    throw new Error('useModalCampoContext deve ser usado dentro de ModalCampoProvider.');
  }
  return state;
}
