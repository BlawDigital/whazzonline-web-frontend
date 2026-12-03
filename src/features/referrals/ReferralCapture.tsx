import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import type { RootState } from "../../store/store";
import { useResolveReferralQuery } from "../profile/api/profileFinanceApi";
import { isValidReferralCode, storeInvitation } from "./referralInvitation";

/**
 * Captures `?ref=CODE` from any landing URL (for example `/signup?ref=ABCD2345`),
 * checks it with the API and keeps it until registration is finished.
 */
export function ReferralCapture() {
  const { search } = useLocation();
  const code = new URLSearchParams(search).get("ref")?.trim() ?? "";
  const valid = isValidReferralCode(code);
  const { data } = useResolveReferralQuery(code, { skip: !valid });
  const token = useSelector((state: RootState) => state.auth.accessToken);
  const { data: me } = useGetCurrentUserQuery(undefined, { skip: !token });
  const ownCode = (
    (me?.user ?? me) as { referralCode?: string | null } | undefined
  )?.referralCode;
  useEffect(() => {
    // Never keep a member's own code as the code they "signed up with".
    if (data?.code && data.code.toLowerCase() !== ownCode?.toLowerCase())
      storeInvitation(data.code);
  }, [data, ownCode]);
  return null;
}
