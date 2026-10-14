import { Navigate } from "react-router-dom";
export function ReferralsSection({ userId }: { userId: string }) {
  return <Navigate to="/referrals" replace state={{ userId }} />;
}
