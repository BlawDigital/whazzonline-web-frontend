import AppHeader from "../../../../components/layout/AppHeader";
import AppFooter from "../../../../features/onboarding/components/layout/AppFooter";
import { OfferTypeSelector } from "../../sections/price-discount/OfferTypeSelector";

export default function Selector() {
  return (
    <>
    <AppHeader />
    <OfferTypeSelector />
    <AppFooter />
    </>
  )
}