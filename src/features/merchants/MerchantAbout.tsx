import { useState } from "react";
import { sellerRequest } from "../seller/api/sellerApi";
export type MerchantAboutData = {
  description: string;
  about?: string | null;
  socialLinks?: {
    label: string;
    url: string;
  }[];
  representativeName?: string | null;
  representativeRole?: string | null;
  representativeBio?: string | null;
};
export function MerchantAbout({
  profile,
  userId,
  token,
  onSaved,
}: {
  profile: MerchantAboutData;
  userId?: string;
  token?: string;
  onSaved?: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const links = String(data.get("links") || "")
        .split("\n")
        .filter((line) => line.trim())
        .map((line) => {
          const split = line.indexOf("|");
          if (split < 1)
            throw new Error(
              "Write links as Label | https://address, one per line.",
            );
          return {
            label: line.slice(0, split).trim(),
            url: line.slice(split + 1).trim(),
          };
        });
      await sellerRequest(
        `/vendors/${userId}/storefront`,
        token || "",
        "PATCH",
        {
          description: String(data.get("description")).trim(),
          about: String(data.get("about")).trim(),
          representativeName: String(data.get("name")).trim(),
          representativeRole: String(data.get("role")),
          representativeBio: String(data.get("bio")).trim(),
          socialLinks: links,
        },
      );
      setEditing(false);
      onSaved?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="my-8 rounded-2xl bg-gray-50 p-6 sm:p-10">
      {editing ? (
        <form className="grid gap-4" onSubmit={(event) => void save(event)}>
          <label>
            Profile introduction
            <textarea
              name="description"
              defaultValue={profile.description}
              required
              minLength={10}
              maxLength={300}
              className="block w-full rounded-lg border p-3"
            />
          </label>
          <label>
            Our story
            <textarea
              name="about"
              defaultValue={profile.about || ""}
              maxLength={10000}
              rows={10}
              className="block w-full rounded-lg border p-3"
            />
          </label>
          <label>
            CEO or authorized representative
            <input
              name="name"
              required
              minLength={2}
              maxLength={120}
              defaultValue={profile.representativeName || ""}
              className="block w-full rounded-lg border p-3"
            />
          </label>
          <label>
            Role
            <select
              name="role"
              defaultValue={
                profile.representativeRole || "Authorized representative"
              }
              className="ml-3 rounded border p-2"
            >
              <option>CEO</option>
              <option>Authorized representative</option>
            </select>
          </label>
          <label>
            Representative biography
            <textarea
              name="bio"
              defaultValue={profile.representativeBio || ""}
              maxLength={2000}
              className="block w-full rounded-lg border p-3"
            />
          </label>
          <label>
            Social and other links
            <textarea
              name="links"
              defaultValue={
                profile.socialLinks
                  ?.map((link) => `${link.label} | ${link.url}`)
                  .join("\n") || ""
              }
              placeholder="Instagram | https://instagram.com/your-shop"
              rows={5}
              className="block w-full rounded-lg border p-3"
            />
          </label>
          <p className="text-sm text-gray-500">
            One link per line: Label | https://address
          </p>
          {error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}
          <div className="flex gap-4">
            <button
              disabled={busy}
              className="rounded-full bg-green-600 px-6 py-3 text-white"
            >
              {busy ? "Saving…" : "Save About"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="text-sm font-medium uppercase text-green-700">
            About this merchant
          </p>
          <h2 className="mt-3 text-2xl font-semibold">Our story</h2>
          <p className="mt-4 whitespace-pre-wrap leading-8 text-gray-600">
            {profile.about || profile.description}
          </p>
          <div className="mt-8 rounded-xl bg-white p-5">
            <h3 className="font-semibold">The person behind the business</h3>
            {profile.representativeName ? (
              <>
                <p className="mt-3 font-medium">{profile.representativeName}</p>
                <p className="text-sm text-green-700">
                  {profile.representativeRole}
                </p>
                <p className="mt-3 whitespace-pre-wrap text-gray-600">
                  {profile.representativeBio}
                </p>
              </>
            ) : (
              <p className="mt-3 text-gray-500">
                Representative details have not been added yet.
              </p>
            )}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {profile.socialLinks
              ?.filter((link) => /^https?:\/\//i.test(link.url))
              .map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border bg-white px-5 py-2 text-green-700"
                >
                  {link.label}
                </a>
              ))}
          </div>
          {userId && (
            <button
              onClick={() => setEditing(true)}
              className="mt-6 rounded-full bg-green-600 px-6 py-3 text-white"
            >
              Edit About
            </button>
          )}
        </>
      )}
    </section>
  );
}
