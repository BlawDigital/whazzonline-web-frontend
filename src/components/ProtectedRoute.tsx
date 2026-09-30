import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

import type { RootState } from "../store/store";
import { AuthenticationRequired } from "../features/checkout/components/AuthenticationRequired";

export default function ProtectedRoute() {
  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  if (!accessToken) {
    return <AuthenticationRequired />;
  }

  return <Outlet />;
}
