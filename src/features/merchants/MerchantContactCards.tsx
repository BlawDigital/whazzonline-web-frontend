import { Clock3, Phone } from "lucide-react";
import type { StorefrontDetails } from "./storefrontDetails";
export function MerchantContactCards({
  details,
}: {
  details: StorefrontDetails;
}) {
  const number = details.phone?.replace(/[^+\d]/g, "");
  return (
    <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:mt-8">
      <section
        aria-label="Business hours"
        className="min-w-0 rounded-2xl bg-[#fafafa] p-5"
      >
        <h3 className="flex items-center gap-3 text-xs font-bold">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-[#22b162]">
            <Clock3 size={19} fill="currentColor" stroke="white" />
          </span>
          Business Hours
        </h3>
        {details.businessHours?.length ? (
          <dl className="mt-5 text-xs leading-[17px] text-[#737373]">
            {details.businessHours.map((row, index) => (
              <div
                key={`${row.label}:${index}`}
                className="grid grid-cols-2 gap-3"
              >
                <dt className="min-w-0 break-words">{row.label}:</dt>
                <dd className="min-w-0 break-words text-right">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-5 text-xs text-gray-500">
            Business hours have not been added yet.
          </p>
        )}
      </section>
      <section
        aria-label="Public contact information"
        className="min-w-0 rounded-2xl bg-[#fafafa] p-5"
      >
        <h3 className="flex items-center gap-3 text-xs font-bold">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-[#22b162]">
            <Phone size={18} fill="currentColor" />
          </span>
          Contact Info
        </h3>
        <div className="mt-5 break-words text-xs leading-[17px] text-[#737373]">
          {details.phone &&
            (number && number.length >= 6 ? (
              <a href={`tel:${number}`} className="block hover:underline">
                {details.phone}
              </a>
            ) : (
              <p>{details.phone}</p>
            ))}
          {details.email && (
            <a
              href={`mailto:${encodeURIComponent(details.email)}`}
              className="block hover:underline"
            >
              {details.email}
            </a>
          )}
          {details.handle && <p>{details.handle}</p>}
          {!details.phone && !details.email && !details.handle && (
            <p>Public contact details have not been added yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
