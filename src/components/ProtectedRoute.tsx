import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import type { RootState } from "../store/store";

export default function ProtectedRoute() {
  const location = useLocation();

  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  if (!accessToken) {
    return (
      <Navigate
        to="/auth/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}
