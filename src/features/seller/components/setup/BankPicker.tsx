import { useState } from "react";
import { Landmark } from "lucide-react";
import catalogue from "../../data/nigerian-banks.json";
export type Bank = {
  code: string;
  name: string;
  logo: string;
};
export function BankPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (bank: Bank) => void;
}) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const selected = catalogue.banks.find((bank) => bank.code === value);
  const banks = catalogue.banks.filter((bank) =>
    `${bank.name} ${bank.code} ${bank.aliases?.join(" ") ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <div className="bank-picker relative mt-[22px] text-[13px] min-[1700px]:text-[16px] min-[1700px]:mt-[24px]">
      <label>Select bank</label>
      <button
        className="bank-selected flex items-center gap-[12px] min-h-[48px] rounded-[9px] [background:#f8f8f8] w-[100%] mt-[8px] [padding:10px_12px] text-left [&_span]:ml-[auto] [&_img]:w-[42px] [&_img]:h-[28px] [&_img]:object-contain"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {selected ? (
          <>
            {selected.logo ? (
              <img src={selected.logo} alt="" />
            ) : (
              <Landmark aria-label="Bank logo unavailable" />
            )}
            {selected.name}
          </>
        ) : (
          "Select bank"
        )}
        <span>⌄</span>
      </button>
      {open && (
        <section
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
          className="bank-options absolute z-[10] right-[18px] top-[65px] [background:white] [border:1px_solid_#eee] [box-shadow:0_6px_15px_#00000008] rounded-[12px] p-[18px] w-[270px] max-w-[90vw] [&_>_input]:w-[100%] [&_>_input]:[background:#f4f4f4] [&_>_input]:rounded-[8px] [&_>_input]:p-[10px] [&_>_input]:text-[12px] [&_>_div]:max-h-[290px] [&_>_div]:overflow-auto [&_>_div]:mt-[12px] [&_button]:w-[100%] [&_button]:[padding:14px_0] [&_button]:flex [&_button]:items-center [&_button]:gap-[10px] [&_button]:[border-bottom:1px_solid_#f0f0f0] [&_button]:text-left [&_button]:text-[11px] [&_img]:h-[32px] [&_img]:w-[70px] [&_img]:object-contain [&_header]:flex [&_header]:justify-between [&_header]:items-center [&_header]:mb-[20px] [&_header_button]:w-[auto] [&_header_button]:[border:0] [&_header_button]:p-[0] [&_header_button]:text-[23px]"
          aria-label="Choose a Nigerian bank"
        >
          <header>
            <strong>Choose bank</strong>
            <button
              type="button"
              aria-label="Close bank chooser"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </header>
          <input
            autoFocus
            aria-label="Search banks"
            placeholder="Search bank name or code"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div>
            {banks.map((bank) => (
              <button
                key={bank.code}
                type="button"
                aria-pressed={value === bank.code}
                onClick={() => {
                  onChange(bank);
                  setOpen(false);
                  setSearch("");
                }}
              >
                {bank.logo ? (
                  <img src={bank.logo} alt="" loading="lazy" />
                ) : (
                  <Landmark aria-label="Bank logo unavailable" />
                )}
                {bank.name}
              </button>
            ))}
            {!banks.length && <p>No banks found. Try another name.</p>}
          </div>
        </section>
      )}
    </div>
  );
}
