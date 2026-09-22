import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {useUpdateProfileMutation, useLazyGetMyInterestsQuery } from "../../api/auth.api";

export default function CompleteProfileStep3() {
  const navigate = useNavigate();

  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [error, setError] = useState("");

  const [
    getMyInterests,
    {
      data: interests = [],
      isLoading: isLoadingInterests,
      isError: isInterestsError,
    },
  ] = useLazyGetMyInterestsQuery();

  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();

  useEffect(() => {
    getMyInterests();
  }, [getMyInterests]);

  useEffect(() => {
    if (interests.length > 0) {
      setSelectedInterests(interests.filter((interest) => interest.isSelected).map((interests) => interests.slug),
      );
    }
  }, [interests]);

  const toggleInterest = (interestSlug: string) => {
    setSelectedInterests((current) =>
      current.includes(interestSlug)
        ? current.filter((slug) => slug !== interestSlug)
        : [...current, interestSlug],
    );
  };

  const handleContinue = async () => {
    if (selectedInterests.length === 0 || isSaving) {
      return;
    }

    setError("");

    try {
      await updateProfile({ interests: selectedInterests, }).unwrap();

      navigate("/profile/complete/4");
    } catch (error) {
      console.error("Failed to save interests:", error);
      setError("We couldn't save your interests. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8 sm:px-8">
        {/* Progress */}
        <div className="mb-10">
          <div className="grid grid-cols-4 gap-2">
            <div className="h-1.5 rounded-full bg-[#27AE60]" />
            <div className="h-1.5 rounded-full bg-[#27AE60]" />
            <div className="h-1.5 rounded-full bg-[#27AE60]" />
            <div className="h-1.5 rounded-full bg-gray-200" />
          </div>

          <p className="mt-3 text-xs font-medium text-gray-500">
            Step 3 of 4
          </p>
        </div>

        {/* Heading */}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
            What do you love to shop for?
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Select your interests and we'll show you stores and products
            you'll actually care about.
          </p>
        </div>

        {/* Interests */}
        {isLoadingInterests ? (
          <div className="mt-8 text-sm text-gray-500">
            Loading interests...
          </div>
        ) : isInterestsError ? (
          <div className="mt-8 text-sm text-red-600">
            We couldn't load the available interests. Please try again.
          </div>
        ) : (
          <div className="mt-8 flex flex-wrap gap-3">
            {interests.map((interest) => {
              const isSelected = selectedInterests.includes(
                interest.slug,
              );

              return (
                <button
                  key={interest.id}
                  type="button"
                  onClick={() => toggleInterest(interest.slug)}
                  aria-pressed={isSelected}
                  disabled={isSaving}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition ${isSelected
                    ? "border-[#27AE60] bg-green-50 text-[#27AE60]"
                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                    } ${isSaving
                      ? "cursor-not-allowed opacity-70"
                      : ""
                    }`}
                >
                  <span>{interest.name}</span>

                  {isSelected && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#27AE60] text-xs font-bold text-white">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Save error */}
        {error && (
          <p className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Continue */}
        <div className="mt-auto pt-10">
          <button
            type="button"
            onClick={handleContinue}
            disabled={
              selectedInterests.length === 0 ||
              isLoadingInterests ||
              isSaving
            }
            className="w-full rounded-xl bg-[#27AE60] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#219653] disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {isSaving ? "Saving..." : "Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}
