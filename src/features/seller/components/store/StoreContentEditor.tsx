import { useState } from "react";
import { sellerRequest } from "../../api/sellerApi";
import type { StoreProfile } from "../../types/seller";
export function StoreContentEditor({
  profile,
  token,
  onSaved,
}: {
  profile: StoreProfile;
  token: string;
  onSaved: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState({
    storeName: "",
    category: "",
    subCategory: "",
    description: "",
    state: "",
    city: "",
    lga: "",
    address: "",
    landmark: "",
  });
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/vendors/${profile.userId}/storefront`,
        token,
        "PATCH",
        fields,
      );

      const images = new FormData();
      for (const name of ["logo", "banner"]) {
        const file = (form.elements.namedItem(name) as HTMLInputElement)
          ?.files?.[0];
        if (file) images.append(name, file);
      }
      if ([...images.keys()].length)
        await sellerRequest(
          `/vendors/${profile.userId}/identity`,
          token,
          "POST",
          images,
        );
      setEditing(false);
      onSaved();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update your store.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="store-content-editor">
      {/* <button
        className="seller-button outline"
        onClick={() => {
          if (!editing)
            setFields({
              storeName: profile.storeName,
              category: profile.category,
              subCategory: profile.subCategory,
              description: profile.description,
              state: profile.state,
              city: profile.city,
              lga: profile.lga,
              address: profile.address,
              landmark: profile.landmark ?? "",
            });
          setEditing(!editing);
          setError("");
        }}
      >
        {editing ? "Cancel store editing" : "Edit store"}
      </button> */}
      {editing && (
        <form className="product-edit-form" onSubmit={(e) => void save(e)}>
          {Object.entries(fields).map(([key, value]) => (
            <label key={key}>
              {(
                {
                  storeName: "Store name",
                  subCategory: "Sub-category",
                  lga: "LGA",
                } as Record<string, string>
              )[key] ?? key[0].toUpperCase() + key.slice(1)}
              {key === "description" ? (
                <textarea
                  required
                  minLength={10}
                  maxLength={300}
                  value={value}
                  onChange={(e) =>
                    setFields({ ...fields, [key]: e.target.value })
                  }
                />
              ) : (
                <input
                  required={key !== "landmark"}
                  maxLength={
                    key === "address"
                      ? 240
                      : key === "landmark"
                        ? 160
                        : key === "storeName"
                          ? 120
                          : 80
                  }
                  value={value}
                  onChange={(e) =>
                    setFields({ ...fields, [key]: e.target.value })
                  }
                />
              )}
            </label>
          ))}
          <label>
            Store logo
            <input
              name="logo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
            />
          </label>
          <label>
            Store cover
            <input
              name="banner"
              type="file"
              accept="image/png,image/jpeg,image/webp"
            />
          </label>
          {error && (
            <p role="alert" className="seller-error">
              {error}
            </p>
          )}
          <button className="seller-button green" disabled={busy}>
            {busy ? "Saving…" : "Save store changes"}
          </button>
        </form>
      )}
    </div>
  );
}
