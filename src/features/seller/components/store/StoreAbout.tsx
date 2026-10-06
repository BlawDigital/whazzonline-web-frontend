import { Pencil } from "lucide-react";
import { useState } from "react";
import { sellerRequest } from "../../api/sellerApi";
import type { StoreProfile } from "../../types/seller";
import { StoreEmptyState } from "./StoreEmptyState";

export function StoreAbout({
  profile,
  token,
  onSaved,
}: {
  profile: StoreProfile;
  token: string;
  onSaved: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(profile.about ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/vendors/${profile.userId}/storefront`,
        token,
        "PATCH",
        { about: value.trim() },
      );
      setEditing(false);
      onSaved();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save your about.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="store-about">
      {editing ? (
        <form onSubmit={(event) => void save(event)}>
          <label htmlFor="store-about">Brief store description</label>
          <textarea
            id="store-about"
            placeholder="Describe your store"
            maxLength={300}
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
          <p className="muted">{value.length}/300</p>
          {error && (
            <p className="seller-error" role="alert">
              {error}
            </p>
          )}
          <div className="store-page-actions">
            <button className="seller-button green" disabled={busy}>
              {busy ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              className="seller-button outline"
              disabled={busy}
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : profile.about?.trim() ? (
        <>
          <button
            className="store-about-edit"
            onClick={() => {
              setValue(profile.about ?? "");
              setEditing(true);
            }}
          >
            <Pencil size={16} /> Edit
          </button>
          <div className="store-about-copy">{profile.about}</div>
        </>
      ) : (
        <StoreEmptyState kind="About" onAddAbout={() => setEditing(true)} />
      )}
    </section>
  );
}
