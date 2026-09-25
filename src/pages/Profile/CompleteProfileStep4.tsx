import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import avatar from "../../assets/images/avatar.png";
import {
    useGetCurrentUserQuery,
    useUploadAvatarMutation,
} from "../../api/auth.api";
import ProgressDots from "../../features/onboarding/components/visuals/ProgressDots";

export default function CompleteProfileStep4() {
    const navigate = useNavigate();

    const fileInputRef = useRef<HTMLInputElement>(null);

    const [photo, setPhoto] = useState<File | null>(null);
    const [preview, setPreview] = useState("");
    const [error, setError] = useState("");

    const {
        data: currentUser,
        isLoading: isLoadingUser,
    } = useGetCurrentUserQuery();

    const [uploadAvatar, { isLoading: isUploading }] =
        useUploadAvatarMutation();

    const handlePhotoChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select an image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image must be smaller than 5 MB.");
            return;
        }

        setError("");
        setPhoto(file);
        setPreview(URL.createObjectURL(file));
    };

    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const handleContinue = async () => {
        if (!photo || isUploading) {
            return;
        }

        if (!currentUser?.id) {
            setError(
                "We couldn't identify your account. Please try again.",
            );
            return;
        }

        setError("");

        try {
            await uploadAvatar({
                userId: currentUser.id,
                avatar: photo,
            }).unwrap();

            navigate("/profile");
        } catch (error) {
            console.error(
                "Failed to upload avatar:",
                error,
            );

            setError(
                "We couldn't upload your photo. Please try again.",
            );
        }
    };

    return (
        <div className="min-h-screen bg-white">
            <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8 sm:px-8">

                {/* Progress */}
                <div className="mb-10 flex justify-end">
                    <ProgressDots currentStep={4} />
                </div>

                {/* Main Card */}
                <div className="rounded-2xl bg-white p-6 shadow-lg sm:p-8">

                    {/* Heading */}
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                            Upload your photo
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-gray-500">
                            Add a profile photo so people can recognize
                            you.
                        </p>
                    </div>

                    {/* Avatar Picker */}
                    <div className="mt-10 flex flex-col items-center">

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={handlePhotoChange}
                        />

                        <button
                            type="button"
                            onClick={() =>
                                fileInputRef.current?.click()
                            }
                            disabled={isUploading}
                            className="group relative flex h-36 w-36 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-gray-300 bg-gray-100 transition hover:border-[#27AE60]"
                            aria-label="Choose profile photo"
                        >
                            {preview ? (
                                <img
                                    src={preview}
                                    alt="Profile preview"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <img
                                    src={avatar}
                                    alt="Default profile avatar"
                                    className="h-full w-full object-cover"
                                />
                            )}
                        </button>

                        <p className="mt-4 text-center text-sm font-medium text-gray-700">
                            {photo
                                ? photo.name
                                : "Tap to choose a photo"}
                        </p>

                        <p className="mt-1 text-center text-xs text-gray-500">
                            JPG, PNG, or WebP · Maximum 5 MB
                        </p>

                        {error && (
                            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                                <p className="text-center text-sm text-red-600">
                                    {error}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Continue */}
                    <div className="mt-10">
                        <button
                            type="button"
                            onClick={handleContinue}
                            disabled={
                                !photo ||
                                isUploading ||
                                isLoadingUser
                            }
                            className={`h-12 w-full rounded-full text-sm font-semibold text-white transition ${photo &&
                                    !isUploading &&
                                    !isLoadingUser
                                    ? "bg-black hover:bg-gray-800"
                                    : "cursor-not-allowed bg-gray-300"
                                }`}
                        >
                            {isUploading
                                ? "Uploading..."
                                : "Continue"}
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate("/")}
                            disabled={isUploading}
                            className="mt-3 h-10 w-full rounded-full text-sm font-medium text-gray-500 transition hover:text-gray-700"
                        >
                            Skip for now
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}