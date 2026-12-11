import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import {
  type MerchantAccountProfile,
  useLazyGetMerchantProfileQuery,
  useUpdateMerchantProfileMutation,
} from "../api/merchantProfileApi";

const storeFields = [
  { key: "storeName", label: "Store name", min: 3, max: 32, type: "text" },
  { key: "address", label: "Store address", min: 2, max: 240, type: "text" },
  { key: "city", label: "City", min: 2, max: 80, type: "text" },
  { key: "state", label: "State", min: 2, max: 80, type: "text" },
  { key: "email", label: "Store email", min: 0, max: 254, type: "email" },
  { key: "phone", label: "Store phone", min: 0, max: 40, type: "tel" },
] as const;

function fieldsFromProfile(profile: MerchantAccountProfile) {
  return {
    storeName: profile.storeName?.trim() ?? "",
    address: profile.address?.trim() ?? "",
    city: profile.city?.trim() ?? "",
    state: profile.state?.trim() ?? "",
    email: profile.storefrontDetails?.email ?? "",
    phone: profile.storefrontDetails?.phone ?? "",
  };
}

export function EditMerchantProfileDialog({
  onClose,
  onSaved,
  profile,
  userId,
}: {
  onClose: () => void;
  onSaved: () => void;
  profile: MerchantAccountProfile;
  userId: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [original] = useState(() => fieldsFromProfile(profile));
  const [draft, setDraft] = useState(original);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadProfile] = useLazyGetMerchantProfileQuery();
  const [updateProfile] = useUpdateMerchantProfileMutation();

  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const email = draft.email.trim();
    const phone = draft.phone.trim();
    const changes: Parameters<typeof updateProfile>[0]["changes"] = {};
    for (const field of ["storeName", "address", "city", "state"] as const) {
      const value = draft[field].trim();
      if (value !== original[field]) changes[field] = value;
    }

    setSaving(true);
    setError("");
    try {
      if (email !== original.email || phone !== original.phone) {
        const latest = await loadProfile(userId, false).unwrap();
        if (!latest)
          throw new Error("We couldn't load the latest store contact details.");
        changes.storefrontDetails = {
          ...latest.storefrontDetails,
          ...(email !== original.email ? { email } : {}),
          ...(phone !== original.phone ? { phone } : {}),
        };
      }
      if (Object.keys(changes).length > 0) {
        await updateProfile({ userId, changes }).unwrap();
        onSaved();
      }
      onClose();
    } catch (cause) {
      setError(
        getApiErrorMessage(
          cause,
          "We couldn't save your store profile. Please try again.",
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={title}
      aria-busy={saving}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-xl rounded-2xl bg-white p-5 shadow-xl backdrop:bg-black/45 sm:p-6"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id={title} className="text-xl font-semibold">
          Edit store profile
        </h2>
        <button
          type="button"
          aria-label="Close store profile editor"
          disabled={saving}
          onClick={onClose}
          className="grid size-10 place-items-center rounded-full text-gray-600 hover:bg-gray-100"
        >
          <X size={20} />
        </button>
      </div>
      <form onSubmit={save} className="mt-5 grid min-w-0 gap-4 sm:grid-cols-2">
        {storeFields.map(({ key, label, min, max, type }) => (
          <label
            key={key}
            className={
              "min-w-0 text-xs font-medium text-gray-600 " +
              (key === "address" || key === "storeName" ? "sm:col-span-2" : "")
            }
          >
            {label}
            <input
              className="mt-1 block w-full rounded-lg border border-gray-200 p-3 text-sm text-gray-900 outline-none focus:border-[#085e55]"
              disabled={saving}
              maxLength={max}
              minLength={min}
              required={min > 0}
              type={type}
              value={draft[key]}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  [key]: event.target.value,
                }))
              }
            />
          </label>
        ))}
        {!!error && (
          <p role="alert" className="text-sm text-red-600 sm:col-span-2">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="min-h-11 rounded-full bg-[#085e55] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50 sm:col-span-2"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </dialog>
  );
}
