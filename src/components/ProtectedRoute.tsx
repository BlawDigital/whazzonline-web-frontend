import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import type { RootState } from "../store/store";

export default function ProtectedRoute() {
  const accessToken = useSelector((state: RootState) => state.auth.accessToken);
  const location = useLocation();

  if (!accessToken) {
    return (
      <Navigate
        to="/auth/login"
        replace
        state={{
          from: { pathname: location.pathname, search: location.search },
          loginRequired: true,
        }}
      />
    );
  }

  return <Outlet />;
}
