import { lazy, Suspense } from "react";
import NotificationsPage from "./features/notifications/NotificationsPage";
import { BuyerCompletionGate } from "./features/onboarding/BuyerCompletionGate";
import InvoicePage from "./features/invoices/InvoicePage";
import { SessionGuard } from "./components/SessionGuard";
import CreateMerchantOrderPage from "./features/invoices/CreateMerchantOrderPage";
import WalletCheckoutPage from "./features/checkout/pages/WalletCheckoutPage";
import { RouteScrollReset } from "./shared/navigation/RouteScrollReset";
import InvoiceBatchPage from "./features/invoices/InvoiceBatchPage";
import MerchantPaymentsPage from "./features/invoices/MerchantPaymentsPage";
import { LoadingSkeleton } from "./shared/components/LoadingSkeleton";
import { FloatingNotifications } from "./features/merchants/FloatingNotifications";
import SellerOffersPage from "./features/seller/pages/SellerOffersPage";
import SellerNotificationsPage from "./features/seller/pages/SellerNotificationsPage";
import SellerProductPage from "./features/seller/pages/SellerProductPage";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import VendorsPage from "./pages/Vendors/VendorsPage";
import VendorDetailsPage from "./pages/VendorDetails/VendorDetailsPage";
import ProductDetailsPage from "./pages/ProductDetails/ProductDetailsPage";
import PhoneRegistrationPage from "./pages/Auth/PhoneRegistrationFormPage";
import EmailRegistrationPage from "./pages/Auth/EmailRegistrationFormPage";
import EmailVerificationFormPage from "./pages/Auth/EmailVerificationFormPage";
import ReferralInvitationPage from "./features/referrals/ReferralInvitationPage";
import ScrollWatchPage from "./features/scrolls/ScrollWatchPage";
import AdminReferralReviewPage from "./features/referrals/AdminReferralReviewPage";
import { ReferralCapture } from "./features/referrals/ReferralCapture";
import MerchantSubscriptionPage from "./features/referrals/MerchantSubscriptionPage";
import ProfilePage from "./pages/Profile/ProfilePage";
import ProtectedRoute from "./components/ProtectedRoute";
import CompleteProfilePage from "./pages/Profile/CompleteProfile";
import CompleteProfileStep2 from "./pages/Profile/CompleteProfileStep2";
import CompleteProfileStep3 from "./pages/Profile/CompleteProfileStep3";
import CompleteProfileStep4 from "./pages/Profile/CompleteProfileStep4";
import ResetPasswordPage from "./pages/Auth/ResetPassword";
import ResetPasswordVerifyPage from "./pages/Auth/ResetPasswordVerify";
import ResetPasswordNewPage from "./pages/Auth/ResetPasswordNew";
import MarketplacePage from "./pages/MarketPlace/MarketPlace";
import { OnboardingFlow } from "./features/onboarding/pages/OnboardingFlow";
import { useAppSelector } from "./app/hooks";
import ProductsPage from "./pages/Offers/OffersPage";
import CartPage from "./features/checkout/pages/CartPage";
import DeliveryAddressPage from "./features/checkout/pages/DeliveryAddressPage";
import DeliveryLocationPage from "./features/checkout/pages/DeliveryLocationPage";
import CheckoutPage from "./features/checkout/pages/CheckoutPage";
import ChatPage from "./features/chat/pages/ChatPage";
import ChatConversationPage from "./features/chat/pages/ChatConversationPage";
import OrderDetailsPage from "./features/orders/pages/OrderDetailsPage";
import OrdersPage from "./features/orders/pages/OrdersPage";
import SupportPage from "./features/orders/pages/SupportPage";
import ReturnOrderPage from "./features/orders/pages/ReturnOrderPage";
import ReportOrderPage from "./features/orders/pages/ReportOrderPage";
import StartChatPage from "./features/chat/pages/StartChatPage";
import { SellerLayout } from "./features/seller/components/layout/SellerLayout";
import StoreSetupPage from "./features/seller/pages/StoreSetupPage";
import SellerShopPage from "./features/seller/pages/SellerShopPage";
import AddProductPage from "./features/seller/pages/AddProductPage";
import SellerOrdersPage from "./features/seller/orders/pages/SellerOrdersPage";
import SellerOrderDetailPage from "./features/seller/orders/pages/SellerOrderDetailPage";
import SellerOrderStatusPage from "./features/seller/orders/pages/SellerOrderStatusPage";
import SellerOrderDeliveryPage from "./features/seller/orders/pages/SellerOrderDeliveryPage";
import SellerRequestDeliveryPage from "./features/seller/orders/pages/SellerRequestDeliveryPage";
import SellerOrderDisputePage from "./features/seller/orders/pages/SellerOrderDisputePage";
import SellerSupportPage from "./features/seller/orders/pages/SellerSupportPage";
import SellerSupportTicketPage from "./features/seller/orders/pages/SellerSupportTicketPage";
import { useGetCurrentUserQuery } from "./api/auth.api";
import { PageMetadata } from "./shared/seo/RouteMetadata";
import { accountDestination } from "./features/onboarding/authDestination";
import PaystackCallbackPage from "./features/checkout/pages/PaystackCallbackPage";
import AddProductPhotosPage from "./features/seller/pages/AddProductPhotosPage";
import Faq from "./features/faqs/FAQ";
import { FooterContentPage } from "./pages/FooterPages/FooterContentPage";
import {
  PolicyPage,
  ShippingReturnsPage,
} from "./pages/FooterPages/PolicyPage";
import { Provider as AdminStoreProvider } from "react-redux";
import { store as adminStore } from "./admin/store/store";

const AdminApp = lazy(() => import("./admin/App"));

function GuestOnboarding({ entry }: { entry?: "intro" | "signin" | "signup" }) {
  const location = useLocation();
  const from = (
    location.state as { from?: { pathname?: string; search?: string } } | null
  )?.from;
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const { data, isLoading, error, refetch } = useGetCurrentUserQuery(
    undefined,
    {
      skip: !accessToken,
    },
  );
  const user = data?.user ?? data;
  if (accessToken && isLoading)
    return <LoadingSkeleton label="Loading your account" />;
  if (accessToken && (error || !user))
    return (
      <main className="mx-auto max-w-lg p-6 text-center">
        <p role="alert">We couldn’t load your account. Please try again.</p>
        <button
          className="mt-4 rounded-full bg-[#22b162] px-6 py-3 text-sm text-white"
          onClick={() => void refetch()}
        >
          Try again
        </button>
      </main>
    );
  return accessToken ? (
    <Navigate
      to={accountDestination(user, {
        returnTo: from?.pathname
          ? `${from.pathname}${from.search ?? ""}`
          : undefined,
      })}
      replace
    />
  ) : (
    <OnboardingFlow entry={entry} />
  );
}

function AppContent() {
  const location = useLocation();

  if (
    location.pathname === "/admin" ||
    location.pathname.startsWith("/admin/")
  ) {
    return (
      <AdminStoreProvider store={adminStore}>
        <Suspense fallback={<LoadingSkeleton label="Loading admin console" />}>
          <AdminApp />
        </Suspense>
      </AdminStoreProvider>
    );
  }

  return (
  <>
    <SessionGuard />
    <ReferralCapture />
    <RouteScrollReset />
    <PageMetadata />
    <FloatingNotifications />
    <BuyerCompletionGate>
      <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/notifications" element={<NotificationsPage />} />
            </Route>
            <Route path="/seller/setup" element={<StoreSetupPage />} />
            <Route element={<SellerLayout />}>
              <Route path="/seller/shop" element={<SellerShopPage />} />
              <Route
                path="/seller/products/:productId"
                element={<SellerProductPage />}
              />
              <Route path="/seller/products/new" element={<AddProductPage />} />
              <Route
                path="/seller/products/add-photos"
                element={<AddProductPhotosPage />}
              />
              <Route path="/seller/offers" element={<SellerOffersPage />} />
              <Route path="/seller/orders" element={<SellerOrdersPage />} />
              <Route
                path="/seller/orders/create"
                element={<CreateMerchantOrderPage />}
              />
              <Route
                path="/seller/orders/:orderId"
                element={<SellerOrderDetailPage />}
              />
              <Route
                path="/seller/orders/:orderId/status"
                element={<SellerOrderStatusPage />}
              />
              <Route
                path="/seller/orders/:orderId/delivery"
                element={<SellerOrderDeliveryPage />}
              />
              <Route
                path="/seller/orders/:orderId/request-delivery"
                element={<SellerRequestDeliveryPage />}
              />
              <Route
                path="/seller/orders/:orderId/report"
                element={<SellerOrderDisputePage />}
              />
              <Route path="/seller/support" element={<SellerSupportPage />} />
              <Route
                path="/seller/support/:ticketId"
                element={<SellerSupportTicketPage />}
              />
              <Route
                path="/seller/notifications"
                element={<SellerNotificationsPage />}
              />
            </Route>
            <Route path="/ref/:code" element={<ReferralInvitationPage />} />
            <Route path="/scrolls/:id" element={<ScrollWatchPage />} />
            <Route path="/sell" element={<FooterContentPage />} />
            <Route path="/business" element={<FooterContentPage />} />
            <Route path="/brand-protection" element={<FooterContentPage />} />
            <Route path="/about" element={<FooterContentPage />} />
            <Route path="/careers" element={<FooterContentPage />} />
            <Route path="/sustainability" element={<FooterContentPage />} />
            <Route path="/contact" element={<FooterContentPage />} />
            <Route path="/payment-methods" element={<FooterContentPage />} />
            <Route
              path="/privacy-policy"
              element={<PolicyPage documentKey="privacy" />}
            />
            <Route
              path="/terms-of-service"
              element={<PolicyPage documentKey="terms" />}
            />
            <Route
              path="/cookie-policy"
              element={<PolicyPage documentKey="cookie" />}
            />
            <Route
              path="/vendor-terms"
              element={<PolicyPage documentKey="vendor" />}
            />
            <Route path="/shipping-returns" element={<ShippingReturnsPage />} />
            <Route path="/" element={<GuestOnboarding />} />

            <Route path="/onboarding" element={<GuestOnboarding />} />
            {/* Offers */}
            <Route element={<ProtectedRoute />}>
              <Route path="/offers" element={<ProductsPage />} />
            </Route>
            <Route path="/support" element={<SupportPage />} />
            <Route element={<ProtectedRoute />}>
              <Route
                path="/admin/referrals"
                element={<AdminReferralReviewPage />}
              />
            </Route>
            {/* Vendors */}
            <Route path="/vendors" element={<VendorsPage />} />

            {/* Vendor storefront */}
            <Route path="/vendors/:vendorId" element={<VendorDetailsPage />} />

            {/* Product details */}
            <Route
              path="/vendors/:vendorId/products/:productId"
              element={<ProductDetailsPage />}
            />
            {/* Product details */}
            <Route
              path="/marketplace/product/:vendorId/:productId"
              element={<ProductDetailsPage />}
            />

            <Route path="/cart" element={<CartPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/invoices/:invoiceId" element={<InvoicePage />} />
              <Route
                path="/checkout/wallet/:orderId"
                element={<WalletCheckoutPage />}
              />
              <Route path="/checkout/invoices" element={<InvoiceBatchPage />} />
            </Route>

            <Route
              path="/auth/login"
              element={<GuestOnboarding entry="signin" />}
            />

            <Route
              path="/auth/register"
              element={<GuestOnboarding entry="signup" />}
            />

            <Route
              path="/auth/register/method"
              element={<GuestOnboarding entry="signup" />}
            />
            <Route
              path="/auth/register/phone/verify"
              element={<PhoneRegistrationPage />}
            />
            <Route
              path="/auth/register/email"
              element={<EmailRegistrationPage />}
            />
            <Route
              path="/auth/register/email/verify"
              element={<EmailVerificationFormPage />}
            />
            <Route element={<ProtectedRoute />}>
              <Route
                path="/checkout/delivery-address"
                element={<DeliveryAddressPage />}
              />
              <Route
                path="/checkout/delivery-location"
                element={<DeliveryLocationPage />}
              />
              <Route path="/checkout/payment" element={<CheckoutPage />} />
            </Route>

            {/* paystack callback */}
            <Route
              path="/checkout/payment/callback"
              element={<PaystackCallbackPage />}
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/vendors" replace />} />
            {/* Profile */}
            <Route element={<ProtectedRoute />}>
              <Route path="/chat" element={<ChatPage />} />
              <Route
                path="/chat/:conversationId"
                element={<ChatConversationPage />}
              />
              <Route
                path="/chat/vendor/:vendorId"
                element={<StartChatPage />}
              />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/orders/:orderId" element={<OrderDetailsPage />} />
              <Route
                path="/orders/:orderId/return"
                element={<ReturnOrderPage />}
              />
              <Route
                path="/orders/:orderId/report"
                element={<ReportOrderPage />}
              />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/wallet-pin" element={<ProfilePage />} />
              <Route
                path="/merchant/payments"
                element={<MerchantPaymentsPage />}
              />
              <Route path="/referrals" element={<ProfilePage />} />
              <Route path="/referrals/:view" element={<ProfilePage />} />
              <Route
                path="/subscription"
                element={<MerchantSubscriptionPage />}
              />
            </Route>
            {/* Profile */}
            <Route element={<ProtectedRoute />}>
              <Route
                path="/profile/complete"
                element={<CompleteProfilePage />}
              />
              <Route
                path="/profile/complete/5"
                element={<CompleteProfilePage />}
              />

              <Route
                path="/profile/complete/2"
                element={<CompleteProfileStep2 />}
              />
              <Route
                path="/profile/complete/3"
                element={<CompleteProfileStep3 />}
              />
              <Route
                path="/profile/complete/4"
                element={<CompleteProfileStep4 />}
              />
            </Route>
            <Route
              path="/auth/reset-password"
              element={<ResetPasswordPage />}
            />
            <Route
              path="/auth/reset-password/verify"
              element={<ResetPasswordVerifyPage />}
            />
            <Route
              path="/auth/reset-password/new"
              element={<ResetPasswordNewPage />}
            />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/faqs/question" element={<Faq />} />
      </Routes>
    </BuyerCompletionGate>
  </>
  );
}

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </CartProvider>
  );
}
