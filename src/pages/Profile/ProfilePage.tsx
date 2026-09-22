import { LogOut, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import { useGetCurrentUserQuery, authApi, } from "../../api/auth.api";

import { logout, } from "../../store/authSlice";

export default function ProfilePage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const getAvatarUrl = (avatarUrl?: string | null) => {
    if (!avatarUrl) {
      return null;
    }
    if (avatarUrl.startsWith("http")) {
      return avatarUrl;
    }

    return `${import.meta.env.VITE_API_URL}${avatarUrl}`;
  };
  const { data, isLoading, isError, } = useGetCurrentUserQuery();


  const user = data?.user ?? data;

  const avatarUrl = getAvatarUrl(user?.avatarUrl);
  const profileIncomplete =

    !user?.firstName ||
    !user?.lastName ||
    !user?.dateOfBirth ||
    !user?.state ||
    !user?.city ||
    !user?.email ||
    !user?.address ||
    !user?.avatarUrl;

  const handleLogout = () => {
    dispatch(logout());

    dispatch(authApi.util.resetApiState());

    navigate("/auth/login");
  };




  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 px-5 py-10">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
            <p className="text-sm text-gray-500">
              Loading your profile...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="min-h-screen bg-gray-50 px-5 py-10">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <p className="text-sm text-red-600">
              We couldn't load your profile.
            </p>

            <button
              onClick={() => navigate("/auth/login")}
              className="mt-5 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
            >
              Back to login
            </button>
          </div>
        </div>
      </div>
    );
  }


  const formatDateOfBirth = (dateOfBirth?: string | null) => {
    if (!dateOfBirth) {
      return "Not provided";
    }

    const [year, month, day] = dateOfBirth.split("-");

    if (!year || !month || !day) {
      return dateOfBirth;
    }
    const date = new Date(Number(year), Number(month) - 1, Number(day),);
    if (Number.isNaN(date.getTime())) {
      return dateOfBirth;
    }

    return date.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric", });
  };
  return (
    <div className="min-h-screen bg-gray-50 px-5 py-10">
      <div className="mx-auto max-w-3xl">

        {/* Profile header */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">

          <div className="flex items-center gap-4 border-b border-gray-100 pb-6">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-gray-300 bg-gray-100 p-1 text-gray-700">

              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={`${user.firstName ?? ""} ${user.lastName ?? ""}`}
                  className="h-full w-full rounded-full object-cover" />
              ) : (
                <UserRound size={30} strokeWidth={1.8} />

              )}
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                {user.firstName} {user.lastName}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {user.registrationType ?? "Customer"}
              </p>
            </div>
          </div>

          {/* Account details */}
          <div className="mt-6 space-y-5">

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                First name
              </p>

              <p className="mt-1 text-base text-gray-900">
                {user.firstName || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Last name
              </p>

              <p className="mt-1 text-base text-gray-900">
                {user.lastName || "Not provided"}
              </p>
            </div>


            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Date of Birth
              </p>
              <p className="mt-1 text-base text-gray-900">
                {formatDateOfBirth(user.dateOfBirth)}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                State
              </p>
              <p className="mt-1 text-base text-gray-900">
                {user.state || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                City
              </p>
              <p className="mt-1 text-base text-gray-900">
                {user.city || "Not provided"}
              </p>
            </div>

            <div className="mt-10 border-t border-gray-100 pt-8">
              <h2 className="text-base font-semibold text-gray-900">
                Account Information
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Email
                  </p>

                  <p className="mt-1 text-base text-gray-900">
                    {user.email || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Phone number
                  </p>

                  <p className="mt-1 text-base text-gray-900">
                    {user.phone || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Account type
                  </p>

                  <p className="mt-1 text-base text-gray-900">
                    {user.registrationType || "Not provided"}
                  </p>
                </div>
              </div>


            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Role
              </p>

              <p className="mt-1 text-base text-gray-900">
                {user.role || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Account status
              </p>

              <p className={`mt-1 text-base font-medium ${user.isActive ? "text-green-600" : "text-red-600"}`}>
                {user.isActive ? "Active" : "Inactive"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Phone verified
              </p>

              <p className={`mt-1 text-base font-medium ${user.isVerified ? "text-green-600" : "text-gray-500"}`}>
                {user.isVerified ? "Verified" : "Not verified"}
              </p>
            </div>




          </div>
          {/* Complete profile */}
          {profileIncomplete && (
            <div className="mt-10 border-t border-gray-100 pt-6">
              <div className="rounded-xl bg-gray-50 p-5">
                <h2 className="text-base font-semibold text-gray-900">
                  Complete your profile
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Add the remaining information to complete your profile.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/profile/complete")}
                  className="mt-4 rounded-xl bg-gray-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
                >
                  Complete profile
                </button>
              </div>
            </div>
          )}

          {/* Logout */}
          <div className="mt-10 border-t border-gray-100 pt-6">
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={18} />
              Log out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
