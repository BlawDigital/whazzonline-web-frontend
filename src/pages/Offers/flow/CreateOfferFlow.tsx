'use client';

import { OfferTypeSelector } from '../sections/price-discount/OfferTypeSelector'
import { ProductPicker } from '../sections/price-discount/ProductPicker';
import { DiscountSummary } from '../sections/price-discount/DiscountSummary'
import { useCreateOfferFlow } from './useCreateOfferFlow';

export function CreateOfferFlow() {
  const {
    state,
    selectOfferType,
    selectProducts,
    saveConfig,
    back,
  } = useCreateOfferFlow();

  /* ── Step 1: pick offer type ── */
  if (state.step === 'type') {
    return (
      <OfferTypeSelector
        initialSelected={state.offerType ?? 'bundle'}
        onContinue={selectOfferType}
      />
    );
  }

  /* ── Step 2: pick products ── */
  if (state.step === 'products') {
    return (
      <ProductPicker
        initialSelected={state.productIds}
        onContinue={selectProducts}
        onBack={back}
        continueLabel="Next"
      />
    );
  }

  /* ── Step 3: config (same screen for every offer type) ── */
  return (
    <DiscountSummary
      onContinue={saveConfig}
      onBack={back}
    />
  );
} 