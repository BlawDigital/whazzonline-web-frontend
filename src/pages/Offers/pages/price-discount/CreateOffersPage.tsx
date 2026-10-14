// src/pages/Offers/OffersPage.tsx
import { CreateOffer } from '../../sections/price-discount/CreateOffer';
import { StoreListSection } from '../../sections/price-discount/StoreContacts';
import { FeaturedStoreCards } from '../../sections/price-discount/FeaturedStoreSection';
import AppHeader from '../../../../components/layout/AppHeader';
import AppFooter from '../../../../features/onboarding/components/layout/AppFooter';
export default function OffersPage() {
  return (
    <main className="w-full px-4 pb-20 pt-20 md:px-6">
      <div className="mx-auto flex w-full max-w-382 flex-col items-start gap-16">
        <AppHeader />
        <CreateOffer />        
        <StoreListSection />       
        <FeaturedStoreCards />
        <AppFooter />    
      </div>
    </main>
  );
}