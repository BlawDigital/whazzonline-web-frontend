'use client';

import { useCallback, useState } from 'react';
import type { OfferTypeId } from '../types/marketplace';
import type { FlowState } from './types';

const INITIAL: FlowState = {
  step: 'type',
  offerType: null,
  productIds: [],
  config: {},
};

export function useCreateOfferFlow() {
  const [state, setState] = useState<FlowState>(INITIAL);

  const selectOfferType = useCallback((id: string) => {
    setState((s) => ({ ...s, offerType: id as OfferTypeId, step: 'products' }));
  }, []);

  const selectProducts = useCallback((productIds: string[]) => {
    setState((s) => ({ ...s, productIds, step: 'config' }));
  }, []);

  const saveConfig = useCallback((config: Record<string, unknown>) => {
    setState((s) => ({ ...s, config, step: 'marketing' }));
  }, []);

  const saveMarketing = useCallback(
    (marketing: NonNullable<FlowState['marketing']>) => {
      setState((s) => ({ ...s, marketing, step: 'schedule' }));
    },
    [],
  );

  const saveSchedule = useCallback(
    (schedule: NonNullable<FlowState['schedule']>) => {
      setState((s) => ({ ...s, schedule, step: 'preview' }));
    },
    [],
  );

  /* OfferPreview → OfferProductView */
  const goToProductPreview = useCallback(() => {
    setState((s) => ({ ...s, step: 'product-view' }));
  }, []);

  /* Terminal publish — fired from OfferProductView */
  const publishOffer = useCallback(() => {
    console.log('Publishing offer:', state);
    // TODO: POST /api/offers
    //   await fetch('/api/offers', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify(state),
    //   });
  }, [state]);

  const back = useCallback(() => {
    setState((s) => {
      if (s.step === 'product-view') return { ...s, step: 'preview' };
      if (s.step === 'preview')      return { ...s, step: 'schedule' };
      if (s.step === 'schedule')     return { ...s, step: 'marketing' };
      if (s.step === 'marketing')    return { ...s, step: 'config' };
      if (s.step === 'config')       return { ...s, step: 'products' };
      if (s.step === 'products')     return { ...s, step: 'type' };
      return s;
    });
  }, []);

  const reset = useCallback(() => setState(INITIAL), []);

  return {
    state,
    selectOfferType,
    selectProducts,
    saveConfig,
    saveMarketing,
    saveSchedule,
    goToProductPreview,   // ← matches your flow
    publishOffer,
    back,
    reset,
  };
}