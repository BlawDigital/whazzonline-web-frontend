import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Camera, ImagePlus, LoaderCircle, Upload, X } from "lucide-react";
import { assetUrl, sellerRequest } from "../../api/sellerApi";

function PhotoPreview({
  file,
  currentUrl,
  profile = false,
}: {
  file?: File;
  currentUrl?: string;
  profile?: boolean;
}) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = file ? URL.createObjectURL(file) : assetUrl(currentUrl);
    if (image.current && url) image.current.src = url;
    return () => {
      if (file && url) URL.revokeObjectURL(url);
    };
  }, [file, currentUrl]);
  return file || currentUrl ? (
    <img
      ref={image}
      alt={
        profile ? "Store profile photo preview" : "Store cover photo preview"
      }
      className={`h-full w-full ${profile ? "object-contain" : "object-cover"}`}
    />
  ) : (
    <div className="grid h-full w-full place-content-center justify-items-center gap-2 text-[#79968a]">
      <ImagePlus size={profile ? 28 : 32} aria-hidden="true" />
      {!profile && <span className="text-sm">Add your cover photo</span>}
    </div>
  );
}

export function StoreImagesEditor({
  userId,
  token,
  logoUrl,
  bannerUrl,
  onSaved,
  onClose,
}: {
  userId: string;
  token: string;
  logoUrl?: string;
  bannerUrl?: string;
  onSaved: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const logoInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);
  const submitLock = useRef(false);
  const titleId = useId();
  const [logo, setLogo] = useState<File>();
  const [banner, setBanner] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);
  function choose(file: File | undefined, kind: "logo" | "banner") {
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      !file.size ||
      file.size > 5 * 1024 * 1024
    ) {
      setError("Choose a JPG, PNG, or WebP image up to 5 MB.");
      return;
    }
    setError("");
    if (kind === "logo") setLogo(file);
    else setBanner(file);
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (submitLock.current || busy || (!logo && !banner)) return;
    submitLock.current = true;
    setBusy(true);
    setError("");
    const data = new FormData();
    if (logo) data.append("logo", logo);
    if (banner) data.append("banner", banner);
    try {
      await sellerRequest(
        `/vendors/${encodeURIComponent(userId)}/identity`,
        token,
        "POST",
        data,
      );
      onSaved();
      onClose();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to save your photos. Please try again.",
      );
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={`${titleId}-description`}
      aria-busy={busy}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (!busy && event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-24px)] w-[calc(100vw-24px)] max-w-2xl overflow-hidden rounded-2xl border-0 bg-white p-0 text-[#243b31] shadow-2xl open:flex open:flex-col sm:rounded-3xl [&::backdrop]:bg-black/50"
    >
      <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[#e5ece8] bg-[#f5faf7] p-5 sm:px-7 sm:py-6">
        <div className="min-w-0">
          <h2
            id={titleId}
            className="text-xl font-semibold tracking-tight sm:text-2xl"
          >
            Edit store photos
          </h2>
          <p
            id={`${titleId}-description`}
            className="mt-2 text-sm leading-6 text-[#62766a]"
          >
            Give your store a recognisable profile photo and cover.
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          aria-label="Close photo editor"
          className="-mr-1 -mt-1 grid size-11 shrink-0 place-items-center rounded-full text-[#536b5e] hover:bg-[#e7f0eb] focus-visible:outline-2 focus-visible:outline-[#085e55] disabled:opacity-50"
        >
          <X size={22} />
        </button>
      </header>
      <form
        onSubmit={(event) => void save(event)}
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="min-h-0 space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-7">
          <section aria-label="Cover photo" className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">Cover photo</h3>
              <span className="text-xs text-gray-500">
                A wide image works best
              </span>
            </div>
            <div className="aspect-[3/1] w-full overflow-hidden rounded-2xl border border-[#e0e9e3] bg-[#eef5f0]">
              <PhotoPreview file={banner} currentUrl={bannerUrl} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => bannerInput.current?.click()}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#085e55] px-4 py-2 text-sm font-medium text-[#085e55] hover:bg-[#f3faf7] disabled:opacity-50"
              >
                <Upload size={16} />
                {banner || bannerUrl
                  ? "Change cover photo"
                  : "Choose cover photo"}
              </button>
              {banner && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setBanner(undefined)}
                  className="min-h-11 rounded-full px-3 text-sm text-gray-600 hover:bg-gray-50"
                >
                  Undo cover selection
                </button>
              )}
            </div>
            {banner && (
              <p className="mt-2 break-all text-xs leading-5 text-gray-500">
                {banner.name}
              </p>
            )}
          </section>
          <section
            aria-label="Profile photo"
            className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[#e5ece8] p-4 min-[420px]:flex-row min-[420px]:items-center sm:p-5"
          >
            <div className="size-24 shrink-0 overflow-hidden rounded-full border-4 border-white bg-[#eef5f0] ring-1 ring-[#e0e9e3]">
              <PhotoPreview file={logo} currentUrl={logoUrl} profile />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold">Profile photo</h3>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Your store logo or a clear profile photo.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => logoInput.current?.click()}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#eef6f1] px-4 py-2 text-sm font-medium text-[#085e55] hover:bg-[#e2f0e8] disabled:opacity-50"
                >
                  <Camera size={16} />
                  {logo || logoUrl
                    ? "Change profile photo"
                    : "Choose profile photo"}
                </button>
                {logo && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setLogo(undefined)}
                    className="min-h-11 rounded-full px-3 text-sm text-gray-600 hover:bg-gray-50"
                  >
                    Undo profile selection
                  </button>
                )}
              </div>
              {logo && (
                <p className="mt-2 break-all text-xs leading-5 text-gray-500">
                  {logo.name}
                </p>
              )}
            </div>
          </section>
          <input
            ref={bannerInput}
            type="file"
            aria-label="Choose cover image file"
            className="hidden"
            disabled={busy}
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              choose(event.target.files?.[0], "banner");
              event.target.value = "";
            }}
          />
          <input
            ref={logoInput}
            type="file"
            aria-label="Choose profile image file"
            className="hidden"
            disabled={busy}
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              choose(event.target.files?.[0], "logo");
              event.target.value = "";
            }}
          />
          <p className="text-xs leading-5 text-gray-500">
            JPG, PNG, or WebP · Up to 5 MB per image. Changes appear after you
            save.
          </p>
          {error && (
            <p
              role="alert"
              className="break-words rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
            >
              {error}
            </p>
          )}
        </div>
        <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-[#e5ece8] bg-white p-5 sm:flex-row sm:justify-end sm:px-7">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-12 rounded-full border border-gray-200 px-6 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy || (!logo && !banner)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#085e55] px-7 py-3 text-sm font-semibold text-white hover:bg-[#064c44] disabled:cursor-not-allowed disabled:bg-[#dce7e0] disabled:text-[#708176]"
          >
            {busy && (
              <LoaderCircle size={18} className="motion-safe:animate-spin" />
            )}
            {busy ? "Saving photos…" : "Save changes"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
