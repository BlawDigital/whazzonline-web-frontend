import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import { accountDestination } from "./authDestination";

export function BuyerCompletionGate({ children }: { children: ReactNode }) {
  const token = useAppSelector((state) => state.auth.accessToken);
  const { data: user, isLoading } = useGetCurrentUserQuery(undefined, {
    skip: !token,
  });
  const { pathname } = useLocation();
  if (token && isLoading)
    return (
      <p className="p-6 text-center" role="status">
        Loading your account…
      </p>
    );
  if (
    user &&
    typeof user.buyerOnboardingStep === "number" &&
    user.buyerOnboardingStep < 4 &&
    !pathname.startsWith("/profile/complete") &&
    !pathname.startsWith("/auth") &&
    !pathname.startsWith("/onboarding")
  ) {
    const destination = accountDestination(user);
    if (destination.startsWith("/profile/complete"))
      return <Navigate to={destination} replace />;
  }
  return children;
}
