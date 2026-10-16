'use client';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../../../components/layout/AppHeader';
import AppFooter from '../../../features/onboarding/components/layout/AppFooter';
import { OfferTypeSelector } from '../OfferTypeSelector';
import { ProductPicker } from '../ProductPicker';
import { DiscountSummary } from '../sections/price-discount/DiscountSummary';
import { DeliveryConfig } from '../sections/free-delivery/DeliveryConfig';
import { FlashSalesConfig } from '../sections/flash-sales/FlashSalesConfig';
import OfferDetailsScreen from '../sections/bundle-deal/BundleDiscountSummary';
import { OfferMarketing } from '../sections/marketing/OfferMarketing';
import { OfferSchedule } from '../sections/schedule/OfferSchedule';
import { OfferPreview } from '../sections/schedule/OfferPreview';
import { OfferProductView } from '../sections/checkout/OfferProductPreview';
import OfferPublishedPreview from '../components/ui/OfferPublishedPreview';
import { useCreateOfferFlow } from './useCreateOfferFlow';

const todayISO = () => {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60_000).toISOString().slice(0, 10);
};

export function CreateOfferFlow() {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);

  const {
    state,
    selectOfferType,
    selectProducts,
    saveConfig,
    saveMarketing,
    saveSchedule,
    goToProductPreview,
    publishOffer,
    back,
    reset,
  } = useCreateOfferFlow();

  const step = (() => {
    /* ── Step 1: offer type ── */
    if (state.step === 'type') {
      return (
        <OfferTypeSelector
          initialSelected={state.offerType ?? 'bundle-deal'}
          onContinue={selectOfferType}
        />
      );
    }

    /* ── Step 2: products ── */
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

    /* ── Step 3: config (type-specific) ── */
    if (state.step === 'config') {
      if (state.offerType === 'price-discount') {
        return <DiscountSummary onContinue={saveConfig} onBack={back} />;
      }
      if (state.offerType === 'bundle-deal') {
        return (
          <OfferDetailsScreen
            onContinue={() => saveConfig({})}
            onBack={back}
          />
        );
      }
      if (state.offerType === 'flash-sales') {
        return <FlashSalesConfig onContinue={saveConfig} onBack={back} />;
      }
      if (state.offerType === 'free-delivery') {
        return <DeliveryConfig onContinue={saveConfig} onBack={back} />;
      }
      return <DiscountSummary onContinue={saveConfig} onBack={back} />;
    }

    /* ── Step 4: marketing ── */
    if (state.step === 'marketing') {
      return (
        <OfferMarketing
          initialTitle={state.marketing?.title}
          initialDescription={state.marketing?.description}
          initialImages={state.marketing?.images}
          onContinue={saveMarketing}
          onBack={back}
          continueLabel="Next"
        />
      );
    }

    /* ── Step 5: schedule ── */
    if (state.step === 'schedule') {
      return (
        <OfferSchedule
          initialDuration={state.schedule?.duration ?? '24 hours'}
          initialStartWhen={state.schedule?.startWhen ?? 'immediately'}
          initialDate={state.schedule?.date ?? todayISO()}
          initialTime={state.schedule?.time ?? '10:00'}
          onContinue={saveSchedule}
          continueLabel="Continue"
        />
      );
    }

    /* ── Step 6: preview (Review and Post) ── */
    if (state.step === 'preview') {
      return (
        <OfferPreview
          title={state.marketing?.title ?? 'Weekend Flash Sale — 30% Off'}
          sellerDescription={state.marketing?.description}
          pitch={state.marketing?.description}
          heroImageUrl={state.marketing?.images?.[0]}
          onBack={back}
          onContinue={goToProductPreview}
          continueLabel="Next"
        />
      );
    }

    /* ── Step 7: product-view + publish modal ── */
    if (state.step === 'product-view') {
      const startsAt =
        state.schedule?.startWhen === 'immediately'
          ? 'Immediately'
          : state.schedule?.date ?? todayISO();

      return (
        <>
          <OfferProductView
            pageTitle={state.marketing?.title ?? 'Flash Sales Title'}
            productName={state.marketing?.title ?? 'Product'}
            sku="SKU: 883743478363"
            inStock={true}
            heroImageUrl={state.marketing?.images?.[0]}
            thumbnails={state.marketing?.images}
            runsFor={state.schedule?.duration ?? '24 hours'}
            startsAt={startsAt}
            discountKind={
              (state.config.kind as 'percentage' | 'fixed') ?? 'percentage'
            }
            discountValue={(state.config.discountInput as string) ?? ''}
            originalPrice={Number(state.config.originalPrice) || 18500}
            onContinue={() => {
              publishOffer();
              setShowModal(true);
            }}
            continueLabel="Publish offer"
          />

          {showModal && (
            <OfferPublishedPreview
              onClose={() => {
                setShowModal(false);
                reset();
                navigate('/marketplace');
              }}
            />
          )}
        </>
      );
    }

    return null;
  })();

  return (
    <div className="flex min-h-screen w-full flex-col bg-white">
      <AppHeader />
      <main className="flex w-full flex-1 items-start justify-center px-4 pb-20 pt-20 md:px-6">
        {step}
      </main>
      <AppFooter />
    </div>
  );
}