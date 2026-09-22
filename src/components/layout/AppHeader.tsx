import { UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import type { RootState } from "../../store/store";

interface AppHeaderProps {
  title?: string;
  subtitle?: string;
}

export default function AppHeader({
  title = "WhazzOnline",
  subtitle,
}: AppHeaderProps) {
  const navigate = useNavigate();

  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  const handleProfileClick = () => {
    if (accessToken) {
      navigate("/profile");
    } else {
      navigate("/auth/login");
    }
  };

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">

        <div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">
            {title}
          </h1>

          {subtitle && (
            <p className="mt-0.5 text-sm text-gray-500">
              {subtitle}
            </p>
          )}
        </div>

        <button
          onClick={handleProfileClick}
          aria-label={accessToken ? "Open profile" : "Login"}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition hover:bg-gray-50 hover:text-gray-900"
        >
          <UserRound size={20} strokeWidth={2} />
        </button>

      </div>
    </header>
  );
}
