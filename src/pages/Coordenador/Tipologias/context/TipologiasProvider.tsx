import type { ReactNode } from 'react';
import { TipologiasContext, type TipologiasState } from './TipologiasContext';

interface TipologiasProviderProps {
  state: TipologiasState;
  children: ReactNode;
}

export function TipologiasProvider({ state, children }: TipologiasProviderProps) {
  return <TipologiasContext.Provider value={state}>{children}</TipologiasContext.Provider>;
}
