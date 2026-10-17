import { useState } from "react";
import { Globe } from "lucide-react";
import { MediaImage } from "../../shared/media/MediaImage";
import { RepresentativePhotoField } from "./RepresentativePhotoField";
import { FaFacebookF, FaInstagram, FaTwitter } from "react-icons/fa";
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
  representativePhotoUrl?: string | null;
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
  const [photo, setPhoto] = useState<File>();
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
      if (photo) {
        const upload = new FormData();
        upload.append("photo", photo);
        await sellerRequest(
          `/vendors/${userId}/representative-photo`,
          token || "",
          "POST",
          upload,
        );
      }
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
      setPhoto(undefined);
      onSaved?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="my-8 text-[14px] font-normal leading-6 text-[#242424]">
      {editing ? (
        <form
          className="grid max-w-4xl gap-5 rounded-2xl border border-gray-100 bg-[#FAFAFA] p-5 text-[13px] leading-5 sm:p-7 [&_label]:grid [&_label]:gap-2 [&_input]:text-[13px] [&_textarea]:text-[13px] [&_select]:text-[13px]"
          onSubmit={(event) => void save(event)}
        >
          <label>
            Profile introduction
            <textarea
              name="description"
              defaultValue={profile.description}
              required
              minLength={10}
              maxLength={300}
              className="block w-full rounded-lg border border-gray-200 p-3"
            />
          </label>
          <label>
            Our story
            <textarea
              name="about"
              defaultValue={profile.about || ""}
              maxLength={10000}
              rows={10}
              className="block w-full rounded-lg border border-gray-200 p-3"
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
              className="block w-full rounded-lg border border-gray-200 p-3"
            />
          </label>
          <RepresentativePhotoField
            file={photo}
            saved={profile.representativePhotoUrl}
            disabled={busy}
            onChange={setPhoto}
          />
          <label>
            Role
            <select
              name="role"
              defaultValue={
                profile.representativeRole || "Authorized representative"
              }
              className="w-full rounded-lg border border-gray-200 bg-white p-3"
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
              className="block w-full rounded-lg border border-gray-200 p-3"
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
              className="block w-full rounded-lg border border-gray-200 p-3"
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
              className="rounded-full bg-[#22B162] px-6 py-2.5 text-[13px] font-medium text-white"
            >
              {busy ? "Saving…" : "Save About"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setPhoto(undefined);
                setEditing(false);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          {userId && (
            <div className="mb-5 flex justify-end">
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="rounded-lg bg-[#22B162] px-5 py-2 text-[13px] font-semibold leading-5 text-white"
              >
                Edit
              </button>
            </div>
          )}
          <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
            <div className="min-w-0">
              <h2 className="text-[22px] font-semibold leading-8 sm:text-[24px]">
                Our story
              </h2>
              <p className="mt-5 whitespace-pre-wrap break-words text-[14px] font-normal leading-[1.9] text-[#555555]">
                {profile.about || profile.description}
              </p>
              {!!profile.socialLinks?.some((link) =>
                /^https?:\/\//i.test(link.url),
              ) && (
                <div className="mt-8">
                  <h3 className="text-[14px] font-semibold leading-5">
                    CONNECT WITH US
                  </h3>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {profile.socialLinks
                      .filter((link) => /^https?:\/\//i.test(link.url))
                      .map((link) => {
                        const social = /instagram|facebook|twitter|\bx\b/i.test(
                          link.label,
                        );
                        const Icon = /instagram/i.test(link.label)
                          ? FaInstagram
                          : /facebook/i.test(link.label)
                            ? FaFacebookF
                            : /twitter|\bx\b/i.test(link.label)
                              ? FaTwitter
                              : Globe;
                        return (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={link.label}
                            className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#F4F4F4] text-[13px] leading-5 text-[#242424] hover:bg-gray-200 ${social ? "w-10" : "px-4"}`}
                          >
                            <Icon size={18} aria-hidden="true" />
                            {!social && link.label}
                          </a>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
            <aside
              className="min-w-0 rounded-2xl border border-gray-100 bg-[#FAFAFA] p-5 sm:p-7"
              aria-label="Business representative"
            >
              <h3 className="w-fit border-b border-gray-200 pb-3 text-[18px] font-semibold leading-6">
                {profile.representativeRole === "CEO"
                  ? "CEO Profile"
                  : "Representative Profile"}
              </h3>
              {profile.representativeName ? (
                <>
                  <div className="mt-6 flex items-center gap-5">
                    <MediaImage
                      kind="avatar"
                      src={profile.representativePhotoUrl}
                      alt={`${profile.representativeName} profile`}
                      className="h-20 w-20 shrink-0 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <h4 className="break-words text-[18px] font-semibold leading-6">
                        {profile.representativeName}
                      </h4>
                      <p className="mt-1.5 break-words text-[13px] font-normal leading-5 text-[#22B162]">
                        {profile.representativeRole}
                      </p>
                    </div>
                  </div>
                  <p className="mt-6 whitespace-pre-wrap break-words text-[14px] font-normal leading-6 text-[#666666]">
                    {profile.representativeBio}
                  </p>
                </>
              ) : (
                <p className="mt-5 text-[13px] font-normal leading-6 text-gray-500">
                  Representative details have not been added yet.
                </p>
              )}
            </aside>
          </div>
        </>
      )}
    </section>
  );
}
