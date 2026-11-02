type AccountUser = {
  buyerOnboardingStep?: number | null;
  registrationType?: string | null;
  role?: string | null;
  vendorSetupCompleted?: boolean;
  firstName?: string | null;
  state?: string | null;
  city?: string | null;
};

function safeReturnPath(path?: string) {
  if (!path?.startsWith("/") || path.startsWith("//") || path.includes("\\"))
    return "/vendors";
  if (/^\/(?:auth|onboarding)(?:[/?#]|$)/.test(path) || path === "/")
    return "/vendors";
  return path;
}

/** Shared by registration, both sign-in methods and restored sessions. */
export function accountDestination(
  user: AccountUser,
  options: { registration?: boolean; returnTo?: string } = {},
) {
  const merchant =
    user.registrationType === "SELLER" ||
    user.registrationType === "BUSINESS" ||
    user.role === "VENDOR" ||
    user.role === "BUSINESS";
  if (merchant)
    return user.vendorSetupCompleted
      ? safeReturnPath(options.returnTo)
      : "/seller/setup";
  const buyer = user.registrationType === "BUYER" || user.role === "CUSTOMER";
  if (
    buyer &&
    typeof user.buyerOnboardingStep === "number" &&
    user.buyerOnboardingStep < 4
  ) {
    return (
      [
        "/profile/complete",
        "/profile/complete/2",
        "/profile/complete/4",
        "/profile/complete/3",
      ][user.buyerOnboardingStep] ?? "/profile/complete"
    );
  }
  if (
    buyer &&
    (options.registration ||
      !user.firstName?.trim() ||
      !user.state?.trim() ||
      !user.city?.trim())
  )
    return "/profile/complete";
  return safeReturnPath(options.returnTo);
}
