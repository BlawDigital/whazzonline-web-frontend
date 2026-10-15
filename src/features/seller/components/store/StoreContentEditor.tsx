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
        <form
          className="product-edit-form max-w-[640px] [margin:30px_auto] [border:1px_solid_#eee] rounded-[24px] p-[30px] [&_label]:block [&_label]:text-[13px] [&_label]:mb-[20px] [&_input]:block [&_input]:w-[100%] [&_input]:[background:#f5f5f5] [&_input]:rounded-[8px] [&_input]:mt-[8px] [&_input]:p-[14px] [&_textarea]:block [&_textarea]:w-[100%] [&_textarea]:[background:#f5f5f5] [&_textarea]:rounded-[8px] [&_textarea]:mt-[8px] [&_textarea]:p-[14px] [&_textarea]:min-h-[150px] [&_button]:w-[100%]"
          onSubmit={(e) => void save(e)}
        >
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
            <p
              role="alert"
              className="seller-error [color:#b42318] text-[14px] [margin:20px_auto] text-center max-w-[640px] [&_button]:ml-[15px] [&_button]:underline"
            >
              {error}
            </p>
          )}
          <button
            className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
            disabled={busy}
          >
            {busy ? "Saving…" : "Save store changes"}
          </button>
        </form>
      )}
    </div>
  );
}
