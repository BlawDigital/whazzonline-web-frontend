import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
import AppHeader from "../../../../components/layout/AppHeader";
import { Navigate, Outlet } from "react-router-dom";
import { useGetCurrentUserQuery } from "../../../../api/auth.api";
import { useAppSelector } from "../../../../app/hooks";
import type { AuthUser } from "../../../../types/auth/auth";
import AppFooter from "../../../onboarding/components/layout/AppFooter";
import { isSeller } from "../../api/sellerApi";

export type SellerContext = {
  user: AuthUser;
  token: string;
};
export function SellerLayout() {
  const token = useAppSelector((state) => state.auth.accessToken);
  const { data, isLoading, error, refetch } = useGetCurrentUserQuery(
    undefined,
    { skip: !token },
  );
  if (!token) return <Navigate to="/auth/login" replace />;
  if (isLoading)
    return (
      <main
        className="seller-loading min-h-[65vh] flex items-center justify-center gap-[20px] flex-col"
        role="status"
      >
        <LoadingSkeleton label="Loading your store" />
      </main>
    );
  if (error)
    return (
      <main className="seller-loading min-h-[65vh] flex items-center justify-center gap-[20px] flex-col">
        <p role="alert">Unable to load your account.</p>
        <button onClick={() => void refetch()}>Try again</button>
      </main>
    );
  const user: AuthUser = data?.user ?? data;
  if (!isSeller(user)) return <Navigate to="/vendors" replace />;
  return (
    <div className="seller-app [color:#202020] [background:#fff] min-h-[100vh] [font-family:Poppins,_sans-serif] [&_button]:[font:inherit] [&_input]:[font:inherit] [&_select]:[font:inherit] [&_textarea]:[font:inherit] [&_button:not(:disabled)]:cursor-pointer [&_summary]:cursor-pointer [&_label:has(input[type='file'])]:cursor-pointer [&_button:disabled]:[opacity:0.5] [&_button:disabled]:cursor-wait [&_button:focus-visible]:[outline:2px_solid_#23b363] [&_button:focus-visible]:[outline-offset:3px] [&_a:focus-visible]:[outline:2px_solid_#23b363] [&_a:focus-visible]:[outline-offset:3px] [&_input:focus-visible]:[outline:2px_solid_#23b363] [&_input:focus-visible]:[outline-offset:3px] [&_select:focus-visible]:[outline:2px_solid_#23b363] [&_select:focus-visible]:[outline-offset:3px] [&_textarea:focus-visible]:[outline:2px_solid_#23b363] [&_textarea:focus-visible]:[outline-offset:3px]">
      <AppHeader />
      <Outlet context={{ user, token } satisfies SellerContext} />
      <AppFooter />
    </div>
  );
}
