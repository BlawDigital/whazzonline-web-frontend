import { useEffect } from "react";
import { useLocation } from "react-router-dom";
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
  useEffect(() => {
    if (data?.code) storeInvitation(data.code);
  }, [data]);
  return null;
}
