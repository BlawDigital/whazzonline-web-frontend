import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import avatar from "../../assets/images/avatar.png";
import { useGetCurrentUserQuery, useUploadAvatarMutation, } from "../../api/auth.api";

export default function CompleteProfileStep4() {
    const navigate = useNavigate();

    const fileInputRef = useRef<HTMLInputElement>(null);

    const [photo, setPhoto] = useState<File | null>(null);
    const [preview, setPreview] = useState("");
    const [error, setError] = useState("");

    const { data: currentUser, isLoading: isLoadingUser, } = useGetCurrentUserQuery();

    const [uploadAvatar, { isLoading: isUploading }] = useUploadAvatarMutation();

    const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>,) => {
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
            setError("We couldn't identify your account. Please try again.");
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
            console.error("Failed to upload avatar:", error);
            setError("We couldn't upload your photo. Please try again.");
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
                        <div className="h-1.5 rounded-full bg-[#27AE60]" />
                    </div>

                    <p className="mt-3 text-xs font-medium text-gray-500">
                        Step 4 of 4
                    </p>
                </div>

                {/* Heading */}
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                        Upload your photo
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                        Add a profile photo so people can recognize you.
                    </p>
                </div>

                {/* Avatar picker */}
                <div className="mt-12 flex flex-col items-center">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={handlePhotoChange}
                    />

                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="group relative flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-gray-300 bg-white transition hover:border-[#27AE60] cursor-pointer"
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

                    <p className="mt-4 text-sm font-medium text-gray-700">
                        {photo ? photo.name : "Tap to choose a photo"}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                        JPG, PNG, or WebP · Maximum 5 MB
                    </p>

                    {error && (
                        <p className="mt-3 text-center text-sm text-red-600">
                            {error}
                        </p>
                    )}
                </div>

                {/* Continue */}
                <div className="mt-auto pt-10">
                    <button
                        type="button"
                        onClick={handleContinue}
                        disabled={!photo || isUploading || isLoadingUser}
                        className="w-full rounded-xl bg-[#27AE60] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#219653] disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                        {isUploading ? "Uploading..." : "Continue"}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        disabled={isUploading}
                        className="mt-3 w-full py-2 text-sm font-medium text-gray-500"
                    >
                        Skip for now
                    </button>
                </div>
            </div>
        </div>
    );
}