import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Images, RefreshCw, X } from "lucide-react";
import { useProductCamera } from "../hooks/useProductCamera";

export default function AddProductPhotosPage() {
    const {
        videoRef,
        cameraError,
        startCamera,
        stopCamera,
        switchCamera,
    } = useProductCamera();

    const navigate = useNavigate();
    const galleryRef = useRef<HTMLInputElement>(null);
    const [photos, setPhotos] = useState<File[]>([]);
    const [cameraStarted, setCameraStarted] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [previewUrls, setPreviewUrls] = useState<string[]>([]);

    // Create and clean up image previews.
    useEffect(() => {
        const urls = photos.map((photo) => URL.createObjectURL(photo));
        setPreviewUrls(urls);

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [photos]);

    const capturePhoto = async () => {
        // First tap opens the camera.
        if (!cameraStarted) {
            const started = await startCamera("environment");
            setCameraStarted(started);
            return;
        }

        const video = videoRef.current;

        if (!video || !video.videoWidth || !video.videoHeight) return;

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const context = canvas.getContext("2d");
        if (!context) return;

        context.drawImage(video, 0, 0);

        canvas.toBlob(
            (blob) => {
                if (!blob) return;

                const photo = new File(
                    [blob],
                    `product-${Date.now()}.jpg`,
                    { type: "image/jpeg" },
                );

                // Stop the camera and display the captured photo full-screen.
                stopCamera();
                setCameraStarted(false);

                setPhotos((current) => {
                    setSelectedIndex(current.length);
                    return [...current, photo];
                });
            },
            "image/jpeg",
            0.92,
        );
    };

    const handleGalleryChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const files = Array.from(event.currentTarget.files ?? []).filter(
            (file) => file.type.startsWith("image/"),
        );

        if (files.length) {
            stopCamera();
            setCameraStarted(false);

            setPhotos((current) => {
                setSelectedIndex(current.length);
                return [...current, ...files];
            });
        }

        // Allow the same file to be selected again.
        event.currentTarget.value = "";
    };

    const handleClose = () => {
        stopCamera();
        navigate("/seller/shop");
    };

    const handleNext = () => {
        if (!photos.length) return;

        stopCamera();

        navigate("/seller/products/new", {
            state: { images: photos },
        });
    };

    const handleSwitchCamera = async () => {
        await switchCamera();
    };

    const hasSelectedPhoto = photos.length > 0;
    const selectedPhotoUrl = previewUrls[selectedIndex] ?? previewUrls[0];

    return (
        <main className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-neutral-950 text-white">
            {/* Header */}
            <header className="absolute inset-x-0 top-0 z-30 flex h-16 items-center justify-between bg-[#1B2524] px-4">
                <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close photo selection"
                    className="flex size-10 items-center justify-center rounded-full bg-black/30"
                >
                    <X size={23} />
                </button>

                {!hasSelectedPhoto && !cameraStarted && (
                    <>
                        <h1 className="text-base font-semibold">
                            Add product photos
                        </h1>

                        <span className="w-10" />
                    </>
                )}

                {hasSelectedPhoto && !cameraStarted && (
                    <button
                        type="button"
                        onClick={handleNext}
                        className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-black"
                    >
                        Next
                    </button>
                )}
            </header>

            {/* Full-screen selected image */}
            {hasSelectedPhoto && !cameraStarted ? (
                <section className="absolute inset-0 flex items-center justify-center bg-black">
                    {selectedPhotoUrl && (
                        <img
                            src={selectedPhotoUrl}
                            alt="Selected product"
                            className="h-full w-full object-contain"
                        />
                    )}

                    {/* Image navigation when multiple photos are selected */}
                    {previewUrls.length > 1 && (
                        <div className="absolute bottom-8 left-0 right-0 z-20 flex items-center justify-center gap-2">
                            {previewUrls.map((url, index) => (
                                <button
                                    key={`${url}-${index}`}
                                    type="button"
                                    onClick={() => setSelectedIndex(index)}
                                    aria-label={`View photo ${index + 1}`}
                                    className={`size-2.5 rounded-full ${
                                        selectedIndex === index
                                            ? "bg-white"
                                            : "bg-white/40"
                                    }`}
                                />
                            ))}
                        </div>
                    )}
                </section>
            ) : (
                <>
                    {/* Camera / clothing background */}
                    <section className="relative min-h-0 flex-1 overflow-hidden bg-[linear-gradient(160deg,#66564b,#b7a18b,#49403a)]">
                        {!cameraStarted && (
                            <div
                                className="absolute inset-0 bg-cover bg-center"
                                style={{
                                    backgroundImage:
                                        "url('/images/clothing-rack.jpg')",
                                }}
                            />
                        )}

                        <video
                            ref={videoRef}
                            autoPlay
                            muted
                            playsInline
                            className={`absolute inset-0 size-full object-cover ${
                                cameraStarted ? "block" : "hidden"
                            }`}
                        />

                        {!cameraStarted && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 px-6 text-center">
                                <div className="rounded-full bg-black/30 p-5">
                                    <Camera size={36} />
                                </div>

                                <p className="mt-4 text-sm font-medium">
                                    Ready to photograph your product?
                                </p>

                                <p className="mt-2 text-xs text-white/80">
                                    Tap the white camera button to open your
                                    camera, or choose a photo from your gallery.
                                </p>
                            </div>
                        )}

                        {cameraError && (
                            <div
                                role="alert"
                                className="absolute left-4 right-4 top-20 rounded-xl bg-black/75 p-3 text-sm"
                            >
                                {cameraError}
                            </div>
                        )}
                    </section>

                    {/* Thumbnails and gallery shortcut */}
                    {!cameraStarted && (
                        <div className="flex shrink-0 items-center gap-3 overflow-x-auto bg-neutral-950 px-4 py-3">
                            {previewUrls.map((url, index) => (
                                <button
                                    key={`${url}-${index}`}
                                    type="button"
                                    onClick={() => setSelectedIndex(index)}
                                    aria-label={`Select photo ${index + 1}`}
                                    className={`size-14 shrink-0 overflow-hidden rounded-lg border-2 ${
                                        selectedIndex === index
                                            ? "border-white"
                                            : "border-white/20"
                                    }`}
                                >
                                    <img
                                        src={url}
                                        alt={`Product photo ${index + 1}`}
                                        className="size-full object-cover"
                                    />
                                </button>
                            ))}

                            <button
                                type="button"
                                onClick={() => galleryRef.current?.click()}
                                aria-label="Choose photos from gallery"
                                className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-dashed border-white/50"
                            >
                                <Images size={23} />
                            </button>
                        </div>
                    )}

                    {/* Bottom camera controls */}
                    {!cameraStarted && (
                        <footer className="flex shrink-0 items-center justify-around bg-[#1B2524] px-5 pb-8 pt-3">
                            <button
                                type="button"
                                onClick={() => galleryRef.current?.click()}
                                className="flex min-w-20 flex-col items-center gap-2 text-xs"
                            >
                                <span className="flex size-12 items-center justify-center rounded-xl bg-white/10">
                                    <Images size={23} />
                                </span>
                                Gallery
                            </button>

                            <button
                                type="button"
                                onClick={() => void capturePhoto()}
                                aria-label="Open camera"
                                className="flex size-19 items-center justify-center rounded-full border-[5px] border-white bg-white/20 shadow-[inset_0_0_0_3px_rgba(255,255,255,0.9)]"
                            >
                                <span className="size-13.5 rounded-full bg-white" />
                            </button>

                            <button
                                type="button"
                                onClick={() => void handleSwitchCamera()}
                                disabled={!cameraStarted}
                                className="flex min-w-20 flex-col items-center gap-2 text-xs disabled:opacity-40"
                            >
                                <span className="flex size-12 items-center justify-center rounded-full bg-white/10">
                                    <RefreshCw size={23} />
                                </span>
                                Switch
                            </button>
                        </footer>
                    )}
                </>
            )}

            {/* Device gallery picker */}
            <input
                ref={galleryRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleGalleryChange}
            />
        </main>
    );
}