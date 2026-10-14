import AppHeader from "../../../../components/layout/AppHeader";
import AppFooter from "../../../../features/onboarding/components/layout/AppFooter";
import OfferDetailsScreen from "../../sections/bundle-deal/BundleDiscountSummary";
export default function BundleDeal() {
    return(
        <>
        <AppHeader />
       <OfferDetailsScreen />
         <AppFooter />
        </>
    )
}