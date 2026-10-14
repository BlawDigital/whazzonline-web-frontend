import AppHeader from '../../../../components/layout/AppHeader';
import AppFooter from '../../../../features/onboarding/components/layout/AppFooter';
import { ProductPicker } from '../../sections/price-discount/ProductPicker';


export default function Products() {
    return (
        <>
           <AppHeader />
            <ProductPicker />
            <AppFooter />
        </>
    )
}