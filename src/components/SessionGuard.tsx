import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { SESSION_EXPIRED_EVENT, tokenExpiry } from "../core/api/sessionFetch";
import { logout } from "../store/authSlice";
import type { RootState } from "../store/store";
export function SessionGuard() {
  const token = useSelector((state: RootState) => state.auth.accessToken),
    dispatch = useDispatch(),
    navigate = useNavigate(),
    location = useLocation();
  useEffect(() => {
    if (!token) return;
    let redirected = false;
    const expire = () => {
      if (redirected) return;
      redirected = true;
      dispatch(logout());
      navigate("/auth/login", {
        replace: true,
        state: {
          from: { pathname: location.pathname, search: location.search },
          sessionExpired: true,
        },
      });
    };
    const event = (value: Event) => {
      if ((value as CustomEvent<string>).detail === token) expire();
    };
    const check = () => {
      const expires = tokenExpiry(token);
      if (expires !== null && expires <= Date.now()) expire();
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, event);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    const interval = window.setInterval(check, 15000);
    check();
    return () => {
      clearInterval(interval);
      window.removeEventListener(SESSION_EXPIRED_EVENT, event);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [token, dispatch, navigate, location.pathname, location.search]);
  return null;
}
