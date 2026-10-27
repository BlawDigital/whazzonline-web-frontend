import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { sellerRequest } from "../../api/sellerApi";
export function StoreImagesEditor({
  userId,
  token,
  onSaved,
  onClose,
}: {
  userId: string;
  token: string;
  onSaved: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [logo, setLogo] = useState<File>(),
    [banner, setBanner] = useState<File>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%_-_32px)] max-w-lg rounded-2xl border-0 bg-white p-6 text-sm shadow-xl backdrop:bg-black/50"
    >
      <div className="flex justify-between gap-4">
        <h2 className="text-lg font-semibold">Edit store photos</h2>
        <button
          disabled={busy}
          onClick={onClose}
          aria-label="Close photo editor"
        >
          <X size={20} />
        </button>
      </div>
      <p className="mt-3 text-gray-500">
        Change your store profile photo or cover banner. PNG, JPEG or WebP, up
        to 5 MB each.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (busy) return;
          setBusy(true);
          setError("");
          const data = new FormData();
          if (logo) data.append("logo", logo);
          if (banner) data.append("banner", banner);
          void sellerRequest(
            `/vendors/${encodeURIComponent(userId)}/identity`,
            token,
            "POST",
            data,
          )
            .then(() => {
              onSaved();
              onClose();
            })
            .catch((cause) =>
              setError(
                cause instanceof Error
                  ? cause.message
                  : "Unable to save photos.",
              ),
            )
            .finally(() => setBusy(false));
        }}
      >
        {[
          { label: "Store profile photo", set: setLogo, file: logo },
          { label: "Cover banner", set: setBanner, file: banner },
        ].map((field) => (
          <label key={field.label} className="mt-5 grid gap-2">
            {field.label}
            <input
              type="file"
              disabled={busy}
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                if (
                  !["image/jpeg", "image/png", "image/webp"].includes(
                    file.type,
                  ) ||
                  file.size > 5 * 1024 * 1024
                ) {
                  setError("Choose a PNG, JPEG or WebP image up to 5 MB.");
                  event.target.value = "";
                  return;
                }
                setError("");
                field.set(file);
              }}
            />
            {field.file && (
              <span className="text-xs text-gray-500">{field.file.name}</span>
            )}
          </label>
        ))}
        {error && (
          <p role="alert" className="mt-4 text-red-600">
            {error}
          </p>
        )}
        <button
          disabled={busy || (!logo && !banner)}
          className="mt-6 w-full rounded-full bg-[#22b162] p-3 text-white disabled:opacity-50"
        >
          {busy ? "Saving photos…" : "Save photos"}
        </button>
      </form>
    </dialog>
  );
}
