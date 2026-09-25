import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    useUpdateProfileMutation,
    useLazyGetMyInterestsQuery,
} from "../../api/auth.api";
import ProgressDots from "../../features/onboarding/components/visuals/ProgressDots";

export default function CompleteProfileStep3() {
    const navigate = useNavigate();

    const [selectedInterests, setSelectedInterests] = useState<string[]>(
        [],
    );
    const [error, setError] = useState("");

    const [
        getMyInterests,
        {
            data: interests = [],
            isLoading: isLoadingInterests,
            isError: isInterestsError,
        },
    ] = useLazyGetMyInterestsQuery();

    const [updateProfile, { isLoading: isSaving }] =
        useUpdateProfileMutation();

    /*
     * Load available interests.
     */
    useEffect(() => {
        getMyInterests();
    }, [getMyInterests]);

    /*
     * Preselect interests that are already selected.
     */
    useEffect(() => {
        if (interests.length === 0) return;

        setSelectedInterests(
            interests
                .filter((interest) => interest.isSelected)
                .map((interest) => interest.slug),
        );
    }, [interests]);

    /*
     * Toggle an interest.
     */
    const toggleInterest = (interestSlug: string) => {
        setSelectedInterests((current) =>
            current.includes(interestSlug)
                ? current.filter((slug) => slug !== interestSlug)
                : [...current, interestSlug],
        );

        setError("");
    };

    /*
     * Save interests and continue.
     */
    const handleContinue = async () => {
        if (selectedInterests.length === 0 || isSaving) {
            return;
        }

        setError("");

        try {
            await updateProfile({
                interests: selectedInterests,
            }).unwrap();

            navigate("/profile/complete/4");
        } catch (error) {
            console.error(
                "Failed to save interests:",
                error,
            );

            setError(
                "We couldn't save your interests. Please try again.",
            );
        }
    };

    return (
        <div className="min-h-screen bg-white">
            <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8 sm:px-8">
                 {/* Progress */}
                        <div className="mb-10 flex justify-end">
                          <ProgressDots currentStep={3} />
                        </div>

                {/* Main Card */}
                <div className="rounded-2xl bg-white p-6 shadow-lg sm:p-8">
                    {/* Heading */}
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                            What do you love to shop for?
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-gray-500">
                            Select your interests and we'll show you stores
                            and products you'll actually care about.
                        </p>
                    </div>

                    {/* Interests */}
                    {isLoadingInterests ? (
                        <div className="mt-8 text-sm text-gray-500">
                            Loading interests...
                        </div>
                    ) : isInterestsError ? (
                        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                            <p className="text-sm text-red-600">
                                We couldn't load the available interests.
                                Please try again.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-8 flex flex-wrap gap-3">
                            {interests.map((interest) => {
                                const isSelected =
                                    selectedInterests.includes(
                                        interest.slug,
                                    );

                               return (
    <button
        key={interest.id}
        type="button"
        onClick={() =>
            toggleInterest(interest.slug)
        }
        aria-pressed={isSelected}
        disabled={isSaving}
        className={`inline-flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-200 ${
            isSaving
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
                        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                            <p className="text-sm text-red-600">
                                {error}
                            </p>
                        </div>
                    )}

                    {/* Continue */}
                    <div className="mt-10">
                        <button
                            type="button"
                            onClick={handleContinue}
                            disabled={
                                selectedInterests.length === 0 ||
                                isLoadingInterests ||
                                isSaving
                            }
                            className={`h-12 w-full rounded-full text-sm font-semibold text-white transition ${
                                selectedInterests.length > 0 &&
                                !isLoadingInterests &&
                                !isSaving
                                    ? "bg-black hover:bg-gray-800"
                                    : "cursor-not-allowed bg-gray-300"
                            }`}
                        >
                            {isSaving ? "Saving..." : "Continue"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}