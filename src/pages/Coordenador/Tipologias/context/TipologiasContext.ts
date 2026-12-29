import { createContext, useContext } from 'react';
import { useTipologiasTab } from '../tipologias/useTipologiasTab';

export type TipologiasState = ReturnType<typeof useTipologiasTab>;

export const TipologiasContext = createContext<TipologiasState | null>(null);

export function useTipologiasContext(): TipologiasState {
  const state = useContext(TipologiasContext);
  if (!state) {
    throw new Error('useTipologiasContext deve ser usado dentro de TipologiasProvider.');
  }
  return state;
}