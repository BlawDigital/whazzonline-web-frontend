import AppHeader from "../../../../components/layout/AppHeader";
import { MerchantProfileTabs } from "../../../profile/components/MerchantProfileTabs";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useGetCurrentUserQuery } from "../../../../api/auth.api";
import { useAppSelector } from "../../../../app/hooks";
import type { AuthUser } from "../../../../types/auth/auth";
import AppFooter from "../../../onboarding/components/layout/AppFooter";
import { isSeller } from "../../api/sellerApi";
import "../../styles/seller.css";

export type SellerContext = { user: AuthUser; token: string };
export function SellerLayout() {
  const location = useLocation();
  const token = useAppSelector((state) => state.auth.accessToken);
  const { data, isLoading, error, refetch } = useGetCurrentUserQuery(
    undefined,
    { skip: !token },
  );
  if (!token) return <Navigate to="/auth/login" replace />;
  if (isLoading)
    return (
      <main className="seller-loading" role="status">
        Loading your store…
      </main>
    );
  if (error)
    return (
      <main className="seller-loading">
        <p role="alert">Unable to load your account.</p>
        <button onClick={() => void refetch()}>Try again</button>
      </main>
    );
  const user: AuthUser = data?.user ?? data;
  if (!isSeller(user)) return <Navigate to="/vendors" replace />;
  return (
    <div className="seller-app">
      <AppHeader />
      {location.pathname === "/seller/shop" && (
        <MerchantProfileTabs active="products" />
      )}
      <Outlet context={{ user, token } satisfies SellerContext} />
      <AppFooter />
    </div>
  );
}
