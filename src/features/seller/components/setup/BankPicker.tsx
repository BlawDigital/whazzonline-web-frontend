import { useState } from "react";
import { Landmark } from "lucide-react";
import catalogue from "../../data/nigerian-banks.json";

export type Bank = { code: string; name: string; logo: string };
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
    <div className="bank-picker">
      <label>Select bank</label>
      <button
        className="bank-selected"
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
          className="bank-options"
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
