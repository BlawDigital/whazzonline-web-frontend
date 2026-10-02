import { Bell, Gift, ShoppingBag, Store } from "lucide-react";
import { NavLink, Navigate, Outlet } from "react-router-dom";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import { useAppSelector } from "../../app/hooks";
import type { AuthUser } from "../../types/auth/auth";
import logo from "../../assets/images/logo.png";
import AppFooter from "../onboarding/components/layout/AppFooter";
import { isSeller } from "./api";
import "./seller.css";

export type SellerContext = { user: AuthUser; token: string };
export function SellerLayout() {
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
      <header className="seller-header">
        <div>
          <NavLink to="/seller/shop">
            <img src={logo} alt="Whazz" />
          </NavLink>
          <nav aria-label="Seller navigation">
            {[
              ["Shop", "/seller/shop", ShoppingBag],
              ["Offers", "/seller/offers", Gift],
              ["Orders", "/seller/orders", ShoppingBag],
              ["Marketplace", "/marketplace", Store],
              ["Notification", "/seller/notifications", Bell],
            ].map(([label, to, Icon]) => {
              const Glyph = Icon as typeof Bell;
              return (
                <NavLink key={String(to)} to={String(to)}>
                  <Glyph size={20} />
                  <span>{String(label)}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </header>
      <Outlet context={{ user, token } satisfies SellerContext} />
      <AppFooter />
    </div>
  );
}
