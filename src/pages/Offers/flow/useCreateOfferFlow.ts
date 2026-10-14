'use client';

import { useCallback, useState } from 'react';
import type { FlowState, OfferType } from './types';

const INITIAL: FlowState = {
  step: 'type',
  offerType: null,
  productIds: [],
  config: {},
};

export function useCreateOfferFlow() {
  const [state, setState] = useState<FlowState>(INITIAL);

  const selectOfferType = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      offerType: id as OfferType,
      step: 'products',
    }));
  }, []);

  const selectProducts = useCallback((productIds: string[]) => {
    setState((s) => ({ ...s, productIds, step: 'config' }));
  }, []);

  const saveConfig = useCallback((config: Record<string, unknown>) => {
    setState((s) => ({ ...s, config }));
    // TODO: POST to /api/offers
  }, []);

  const back = useCallback(() => {
    setState((s) => {
      if (s.step === 'config') return { ...s, step: 'products' };
      if (s.step === 'products') return { ...s, step: 'type' };
      return s;
    });
  }, []);

  const reset = useCallback(() => setState(INITIAL), []);

  return {
    state,
    selectOfferType,
    selectProducts,
    saveConfig,
    back,
    reset,
  };
}