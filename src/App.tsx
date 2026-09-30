import { BrowserRouter, Navigate, Route, Routes, } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import VendorsPage from "./pages/Vendors/VendorsPage";
import VendorDetailsPage from "./pages/VendorDetails/VendorDetailsPage";
import ProductDetailsPage from "./pages/ProductDetails/ProductDetailsPage";
import RegistrationMethodPage from "./pages/Auth/RegistrationMethodPage";
import PhoneRegistrationPage from "./pages/Auth/PhoneRegistrationFormPage";
import EmailRegistrationPage from "./pages/Auth/EmailRegistrationFormPage";
import EmailVerificationFormPage from "./pages/Auth/EmailVerificationFormPage";
import ProfilePage from "./pages/Profile/ProfilePage";
import ProtectedRoute from "./components/ProtectedRoute";
import CompleteProfilePage from "./pages/Profile/CompleteProfile";
import CompleteProfileStep2 from "./pages/Profile/CompleteProfileStep2";
import CompleteProfileStep3 from "./pages/Profile/CompleteProfileStep3";
import CompleteProfileStep4 from "./pages/Profile/CompleteProfileStep4";
import ResetPasswordPage from "./pages/Auth/ResetPassword";
import MarketplacePage from "./pages/MarketPlace/MarketPlace";
import { OnboardingFlow } from "./features/onboarding/pages/OnboardingFlow";
import ProductsPage from "./pages/Offers/OffersPage";
import ChatsPage from "./pages/Chats/ChatsPage";
export default function App() {
    return (
        <CartProvider>
            <BrowserRouter>
                <Routes>
                    <Route
                        path="/"
                        element={<OnboardingFlow />}
                    />

                    <Route path="/onboarding" element={<OnboardingFlow />} />
                    {/* Offers */}
                    <Route
                        path="/offers"
                        element={<ProductsPage />} />
                    {/* Vendors */}
                    <Route
                        path="/vendors"
                        element={<VendorsPage />}
                    />

                    {/* Vendor storefront */}
                    <Route
                        path="/vendors/:vendorId"
                        element={<VendorDetailsPage />}
                    />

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

                    <Route
                        path="/auth/login"
                        element={<OnboardingFlow entry="signin" />}
                    />

                    <Route
                        path="/auth/register"
                        element={<OnboardingFlow entry="signup" />}
                    />

                    <Route
                        path="/auth/register/method"
                        element={<RegistrationMethodPage />}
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
                    {/* Fallback */}
                    <Route
                        path="*"
                        element={
                            <Navigate
                                to="/vendors"
                                replace
                            />
                        }
                    />
                    {/* Profile */}
                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/profile"
                            element={<ProfilePage />}
                        />

                    </Route>
                    {/* Profile */}
                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/profile/complete"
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
                        element={<ResetPasswordPage />} />
                    <Route
                        path="/marketplace"
                        element={<MarketplacePage />} />
                    <Route
                        path="/chats"
                        element={<ChatsPage />} />

                    {/* <Route
                        path="/cart"
                        element={}
                        /> */}
                </Routes>
            </BrowserRouter>
        </CartProvider>
    );
}
