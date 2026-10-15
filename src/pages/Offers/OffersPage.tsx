import { useAppSelector } from "../../app/hooks";
import AppHeader from "../../components/layout/AppHeader";
import AppFooter from "../../features/onboarding/components/layout/AppFooter";
import { OffersHub } from "../../features/offers/OffersHub";
import { Navigate } from "react-router-dom";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import { isSeller } from "../../features/seller/api/sellerApi";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
export default function OffersPage() {
  const token = useAppSelector((state) => state.auth.accessToken) || "";
  const { data, isLoading } = useGetCurrentUserQuery(undefined, {
    skip: !token,
  });
  if (isSeller(data?.user ?? data))
    return <Navigate to="/seller/offers" replace />;
  return (
    <div className="min-h-screen bg-white font-[Poppins,sans-serif] text-[#202020]">
      <AppHeader />
      <main className="mx-auto min-h-[65vh] w-[88.4%] max-w-[1440px] pb-12 pt-7 sm:pb-14">
        {token && isLoading ? (
          <LoadingSkeleton label="Loading offers" />
        ) : (
          <OffersHub token={token} />
        )}
      </main>
      <AppFooter />
    </div>
  );
}
