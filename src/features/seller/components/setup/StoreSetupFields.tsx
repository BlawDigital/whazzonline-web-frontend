import type { ReactNode } from "react";
import { BankPicker } from "./BankPicker";
import type { Bank } from "./BankPicker";
import { VENDOR_CATEGORIES, subCategoriesFor } from "../../data/storeOptions";
import locations from "../../data/locations.json";
type Details = {
  storeName: string;
  category: string;
  subCategory: string;
  state: string;
  city: string;
  lga: string;
  address: string;
  landmark: string;
  description: string;
};
type BankDetails = {
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
};
type Props = {
  step: string;
  details: Details;
  user?: {
    registrationType?: string | null;
  };
  field: (
    name: keyof Details,
    label: string,
    placeholder: string,
    maxLength: number,
    required?: boolean,
  ) => ReactNode;
  select: (
    name: keyof Details,
    label: string,
    options: string[],
    placeholder?: string,
  ) => ReactNode;
  update: (name: keyof Details, value: string) => void;
  upload: (name: "logo" | "cac" | "banner", label: string) => ReactNode;
  bank: BankDetails;
  setBank: (value: BankDetails) => void;
  confirmBank: boolean;
  setConfirmBank: (value: boolean) => void;
  banks: Bank[];
  banksLoading: boolean;
  banksError: string;
  retryBanks: () => void;
  sellerType: string;
  setSellerType: (value: string) => void;
};
export function StoreSetupFields({
  step,
  details,
  user,
  field,
  select,
  update,
  upload,
  bank,
  setBank,
  confirmBank,
  setConfirmBank,
  banks,
  banksLoading,
  banksError,
  retryBanks,
  sellerType,
  setSellerType,
}: Props) {
  const currentLocation = locations.find((item) => item.name === details.state);
  return (
    <>
      {step === "business" && (
        <>
          <h1>Tell us a little about your business.</h1>
          <p>
            Your store is your professional presence on Whazzonline. Let’s start
            with the basics.
          </p>
          {field("storeName", "Store name", "Oden Store", 32)}
          <p className="mt-2 text-[11px] text-[#828282]">
            Use a store name customers know
          </p>
          {select(
            "category",
            "Business category",
            VENDOR_CATEGORIES,
            "Select category",
          )}
          {select(
            "subCategory",
            "Sub-category",
            subCategoriesFor(details.category),
            "Select sub-category",
          )}
        </>
      )}
      {step === "location" && (
        <>
          <h1>Store location &amp; Description</h1>
          <p>Where are you located?</p>
          {select(
            "state",
            "State",
            locations.map((item) => item.name),
          )}
          <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
            City
            <input
              required
              maxLength={80}
              list="store-cities"
              placeholder="Select"
              value={details.city}
              onChange={(event) => update("city", event.target.value)}
            />
            <datalist id="store-cities">
              {currentLocation?.cities.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </datalist>
          </label>
          {select("lga", "LGA", currentLocation?.lgas ?? [])}
          {field(
            "address",
            "Physical store or business address",
            "Enter address",
            240,
          )}
          {field("landmark", "Land mark", "Enter address", 160, false)}
          <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
            Brief store description
            <textarea
              required
              maxLength={1000}
              placeholder="Describe your store"
              value={details.description}
              onChange={(event) => update("description", event.target.value)}
            />
          </label>
        </>
      )}
      {step === "identity" && (
        <>
          <h1>Store identity</h1>
          <p>Make your store recognizable</p>
          {upload("logo", "Logo")}
          {upload(
            "cac",
            `Business registration certificate (CAC)${user?.registrationType === "BUSINESS" ? "" : " — optional"}`,
          )}
          <details className="optional-cover text-[12px] [color:#818181] mt-[20px]">
            <summary>Add a store cover (optional)</summary>
            {upload("banner", "Store cover")}
          </details>
        </>
      )}
      {step === "bank" && (
        <>
          <h1>Add your referral payout account.</h1>
          <p>
            Enter the bank details for your referral earnings. Referral payouts
            are processed monthly to your verified account.
          </p>
          <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
            Referral payout account number
            <input
              required
              inputMode="numeric"
              pattern="[0-9]{10}"
              maxLength={10}
              placeholder="Input your account number"
              value={bank.accountNumber}
              onChange={(event) => {
                setConfirmBank(false);
                setBank({
                  ...bank,
                  accountNumber: event.target.value.replace(/\D/g, ""),
                });
              }}
            />
          </label>
          <BankPicker
            value={bank.bankCode}
            banks={banks}
            loading={banksLoading}
            error={banksError}
            onRetry={retryBanks}
            onChange={(selected) => {
              setConfirmBank(false);
              setBank({
                ...bank,
                bankName: selected.name,
                bankCode: selected.code,
              });
            }}
          />
          {confirmBank && (
            <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
              Account holder’s name
              <input
                autoFocus
                required
                maxLength={160}
                placeholder="Name exactly as shown on your bank account"
                value={bank.accountName}
                onChange={(event) =>
                  setBank({ ...bank, accountName: event.target.value })
                }
              />
              <small>
                Your account details will be reviewed with your store.
              </small>
            </label>
          )}
        </>
      )}
      {step === "representative" && (
        <>
          <div className="mb-7">
            <h1>Finalize your store</h1>
            <p>One last step before your store goes live.</p>
          </div>
          <section className="rounded-2xl border border-[#e1eee8] bg-[#f7fbf8] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#dff2e7] text-[#085e55]">
                <span aria-hidden="true" className="text-base font-semibold">
                  1
                </span>
              </span>
              <div>
                <h2 className="text-[15px] font-semibold text-[#202020]">
                  How do you sell?
                </h2>
                <p className="mt-1 text-[12px] leading-[1.5] text-[#6f7d76]">
                  Choose the option that best describes your business.
                </p>
              </div>
            </div>
            <fieldset className="mt-4 grid gap-2" aria-label="How do you sell?">
              {[
                ["RETAILER", "Retailer", "I sell directly to end buyers"],
                [
                  "WHOLESALER",
                  "Wholesaler",
                  "I sell in bulk to other businesses",
                ],
                ["BOTH", "Both", "I sell to buyers and businesses"],
              ].map(([value, title, description]) => {
                const selected = sellerType === value;
                return (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${selected ? "border-[#22b162] bg-white shadow-[0_3px_12px_#085e5512]" : "border-[#e5ebe7] bg-white/70 hover:border-[#b8d7c4]"}`}
                  >
                    <input
                      type="radio"
                      name="sellerType"
                      value={value}
                      checked={selected}
                      onChange={() => setSellerType(value)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${selected ? "border-[#085e55]" : "border-[#b8c2bc]"}`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full bg-[#085e55] ${selected ? "opacity-100" : "opacity-0"}`}
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-medium text-[#202020]">
                        {title}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-[1.45] text-[#748078]">
                        {description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </fieldset>
          </section>
        </>
      )}
    </>
  );
}
