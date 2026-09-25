import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  useGetCurrentUserQuery,
  useUpdateProfileMutation,
} from "../../api/auth.api";

import Name from "../../assets/images/greenBackground.png";
import ProgressDots from "../../features/onboarding/components/visuals/ProgressDots";

const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
  "Federal Capital Territory",
];

const CITIES_BY_STATE: Record<string, string[]> = {
  Lagos: [
    "Ikeja",
    "Lekki",
    "Victoria Island",
    "Surulere",
    "Yaba",
    "Ikorodu",
    "Badagry",
  ],
  Abuja: [
    "Garki",
    "Wuse",
    "Maitama",
    "Asokoro",
    "Gwarinpa",
    "Jabi",
  ],
  Rivers: [
    "Port Harcourt",
    "Bonny",
    "Obio-Akpor",
    "Okrika",
  ],
  Oyo: [
    "Ibadan",
    "Ogbomosho",
    "Oyo",
    "Iseyin",
  ],
  Enugu: [
    "Enugu",
    "Nsukka",
    "Oji River",
    "Udi",
  ],
  Anambra: [
    "Awka",
    "Onitsha",
    "Nnewi",
    "Ekwulobia",
  ],
  Kano: [
    "Kano",
    "Wudil",
    "Bichi",
    "Dambatta",
  ],
  Kaduna: [
    "Kaduna",
    "Zaria",
    "Kafanchan",
    "Birnin Gwari",
  ],
};

export default function CompleteProfilePage() {
  const navigate = useNavigate();

  const {
    data: user,
    isLoading: isLoadingUser,
    isError: isUserError,
  } = useGetCurrentUserQuery();

  const [
    updateProfile,
    { isLoading: isUpdatingProfile },
  ] = useUpdateProfileMutation();

  const [fullName, setFullName] = useState("");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [updateError, setUpdateError] = useState("");

  useEffect(() => {
    if (!user) return;

    const existingFullName = [
      user.firstName,
      user.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    setFullName(existingFullName);

    setState(user.state ?? "");
    setCity(user.city ?? "");

    if (user.dateOfBirth) {
      const [
        existingYear,
        existingMonth,
        existingDay,
      ] = user.dateOfBirth.split("-");

      setYear(existingYear ?? "");
      setMonth(existingMonth ?? "");
      setDay(existingDay ?? "");
    }
  }, [user]);

  const availableCities = state
    ? CITIES_BY_STATE[state] || []
    : [];

  const canContinue =
    fullName.trim().length > 2 &&
    state !== "" &&
    city !== "";

  const handleStateChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    setState(event.target.value);
    setCity("");
  };

  const handleContinue = async () => {
    if (!canContinue || isUpdatingProfile) return;

    setUpdateError("");

    const nameParts = fullName.trim().split(/\s+/);

    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ");

    const dateOfBirth =
      day && month && year
        ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
        : undefined;

    try {
      await updateProfile({
        firstName,
        lastName,
        dateOfBirth,
        state,
        city,
      }).unwrap();

      navigate("/profile/complete/2");
    } catch (error: any) {
      console.error(
        "Failed to update profile:",
        error,
      );

      setUpdateError(
        error?.data?.message ||
        "We couldn't update your profile. Please try again.",
      );
    }
  };

  if (isLoadingUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-sm text-gray-500">
          Loading your profile...
        </p>
      </div>
    );
  }

  if (isUserError || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-5">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-lg">
          <h1 className="text-lg font-semibold text-gray-900">
            We couldn't load your profile
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Please refresh the page and try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8 sm:px-8">


        {/* Progress */}
        <div className="mb-10 flex justify-end">
          <ProgressDots currentStep={1} />
        </div>
        {/* Complete Profile Card */}
        <div className="rounded-2xl bg-white p-6 shadow-lg sm:p-8">

          {/* Heading */}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Tell us a little about yourself.
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              This helps us personalise your shopping experience.
            </p>

            <img
              src={Name}
              alt="WhazzOnline"
              className="mt-6 w-full rounded-2xl object-cover"
            />
          </div>

          {/* Form */}
          <div className="mt-8 space-y-6">

            {/* Full name */}
            <div>
              <label
                htmlFor="fullName"
                className="text-sm font-medium text-gray-700"
              >
                Full Name
              </label>

              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                className="mt-2 h-12 w-full rounded-xl bg-[#F4F4F4] px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Date of birth */}
            <div>
              <label className="text-sm font-medium text-gray-700">
                Date of birth{" "}
                <span className="font-normal text-gray-400">
                  (optional)
                </span>
              </label>

              <div className="mt-2 grid grid-cols-3 gap-3">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  value={day}
                  onChange={(event) => setDay(event.target.value.replace(/\D/g, ""),)}
                  placeholder="DD"
                  className="h-12 rounded-xl bg-[#F4F4F4] px-4 text-center text-sm outline-none focus:border-[#27AE60] focus:ring-2 focus:ring-green-100" />

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  value={month}
                  onChange={(event) =>
                    setMonth(
                      event.target.value.replace(/\D/g, ""),
                    )
                  }
                  placeholder="MM"
                  className="h-12 rounded-xl bg-[#F4F4F4] px-4 text-center text-sm outline-none focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
                />

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={year}
                  onChange={(event) =>
                    setYear(
                      event.target.value.replace(/\D/g, ""),
                    )
                  }
                  placeholder="YYYY"
                  className="h-12 rounded-xl bg-[#F4F4F4] px-4 text-center text-sm outline-none focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>
            {/* State */}
            <div>
              <label
                htmlFor="state"
                className="text-sm font-medium text-gray-700"
              >
                State
              </label>

              <div className="relative mt-2">
                <select
                  id="state"
                  value={state}
                  onChange={handleStateChange}
                  className="h-12 w-full appearance-none rounded-xl  bg-[#F4F4F4] px-4 pr-10 text-sm text-gray-900 outline-none focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
                >
                  <option value="">Select</option>

                  {NIGERIAN_STATES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                {/* Dropdown spinner */}
                <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center">
                  <svg
                    className="h-4 w-4 text-gray-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            </div>
            {/* City */}
            <div>
              <label
                htmlFor="city"
                className="text-sm font-medium text-gray-700"
              >
                City
              </label>

              <div className="relative mt-2">
                <select
                  id="city"
                  value={city}
                  onChange={(event) =>
                    setCity(event.target.value)
                  }
                  disabled={!state}
                  className="h-12 w-full appearance-none rounded-xl  bg-[#F4F4F4] px-4 pr-10 text-sm text-gray-900 outline-none disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
                >
                  <option value="">
                    {state
                      ? "Select"
                      : "Select a state first"}
                  </option>

                  {availableCities.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                {/* Dropdown spinner */}
                <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center">
                  <svg
                    className="h-4 w-4 text-gray-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            </div>
            {/* Error */}
            {updateError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-sm text-red-600">
                  {updateError}
                </p>
              </div>
            )}

            {/* Continue */}
            <button
              type="button"
              disabled={!canContinue || isUpdatingProfile}
              onClick={handleContinue}
              className={`h-12 w-full rounded-xl text-sm font-semibold text-white transition ${canContinue && !isUpdatingProfile
                ? "bg-[#27AE60] hover:bg-[#219653]"
                : "cursor-not-allowed bg-gray-300"
                }`}
            >
              {isUpdatingProfile
                ? "Saving..."
                : "Continue"}
            </button>

          </div>
        </div>

      </div>
    </div>
  );
}