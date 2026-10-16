import { useState, type ReactNode } from "react";
interface OfferField {
  id: string;
  label: string;
  placeholder: string;
  /** "select" renders a dropdown from `options`; default is a text input */
  type?: "select" | "number" | "text";
  options?: string[];
}

interface RecommendedProduct {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
}

interface SummaryRow {
  id: string;
  label: string;
  value: string;
}

export interface OfferDetailsScreenProps {
  title?: string;
  subtitle?: string;
  sectionTitle?: string;
  fields?: OfferField[];
  products?: RecommendedProduct[];
  summary?: SummaryRow[];
  ctaLabel?: string;
  onContinue?: () => void;
  onBack?: () => void;   // ← new
}

const FIELDS: OfferField[] = [
  {
    id: "type",
    label: "Discount type",
    placeholder: "Select a discount type",
    type: "select",
    options: ["Percentage off", "Fixed amount off", "Free delivery", "Buy one, get one"],
  },
  {
    id: "value",
    label: "Discount value",
    placeholder: "Enter a discount value",
    type: "number",
  },
  {
    id: "applies",
    label: "Applies to",
    placeholder: "Choose products or categories",
    type: "select",
    options: ["All products", "Selected products", "A category"],
  },
];

const PRODUCTS: RecommendedProduct[] = [
  { id: "p1", title: "Product name", description: "Short product description goes here for two lines." },
  { id: "p2", title: "Product name", description: "Short product description goes here for two lines." },
  { id: "p3", title: "Product name", description: "Short product description goes here for two lines." },
];

const SUMMARY: SummaryRow[] = [
  { id: "s1", label: "Original price", value: "₦0.00" },
  { id: "s2", label: "Discount", value: "₦0.00" },
  { id: "s3", label: "Offer price", value: "₦0.00" },
];

function Field({
  field,
  font,
  value,
  onChange,
  disabled = false,
}: {
  field: OfferField;
  font: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const inputId = `offer-${field.id}`;
  const control = `h-full w-full bg-transparent text-sm leading-[26px] focus:outline-none disabled:cursor-not-allowed ${font} ${
    value ? "text-[#1C1C1C]" : "text-[#A0A0A0]"
  } placeholder:text-[#A0A0A0]`;

  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={inputId} className="font-poppins text-sm leading-5.5 text-[#1C1C1C]">
        {field.label}
      </label>
      <div
        className={`flex h-14 w-full items-center rounded-[10px] bg-[#F4F4F4] p-2.5 focus-within:ring-2 focus-within:ring-[#27AE60] ${
          disabled ? "opacity-40" : ""
        }`}
      >
        {field.type === "select" ? (
          <select
            id={inputId}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            className={`${control} cursor-pointer`}
          >
            <option value="" disabled>
              {field.placeholder}
            </option>
            {field.options?.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={inputId}
            type={field.type ?? "text"}
            min={field.type === "number" ? 0 : undefined}
            value={value}
            disabled={disabled}
            placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)}
            className={control}
          />
        )}
      </div>
    </div>
  );
}

function ProductCard({
  product,
  selected,
  onSelect,
}: {
  product: RecommendedProduct;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`flex min-h-75 w-full min-w-41.25 flex-col items-center gap-5 rounded-[10px] border bg-white p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27AE60] ${
        selected ? "border-[#27AE60] ring-1 ring-[#27AE60]" : "border-black/5 hover:border-black/20"
      }`}
    >
      <div className="relative h-44 w-full max-w-50 shrink-0 rounded-[5px] border-[2.44px] border-[#F4F4F4] bg-[#F8F8F8]">
        {product.imageUrl && (
          <img
            src={product.imageUrl}
            alt=""
            className="absolute left-1/2 top-1/2 h-40 w-46.25 max-w-[calc(100%-8px)] -translate-x-1/2 -translate-y-1/2 object-contain"
          />
        )}
      </div>

      <div className="flex w-full flex-col">
        <h4 className="font-poppins text-xl font-semibold leading-6 text-[#1C1C1C]">{product.title}</h4>
        <p className="font-poppins text-base leading-6 text-[#444]">{product.description}</p>
      </div>
    </button>
  );
}

function SummaryLine({ row }: { row: SummaryRow }) {
  return (
    <div className="flex w-full items-center justify-between font-poppins text-base leading-2.5">
      <dt className="text-[#1C1C1C]/30">{row.label}</dt>
      <dd className="text-[#1C1C1C]">{row.value}</dd>
    </div>
  );
}

function Card({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-start gap-10 rounded-[20px] border border-[#EAEAEA] p-9">
      {children}
    </div>
  );
}

export default function OfferDetailsScreen({
  title = " Set your offer details",
  subtitle = "This screen adapts based on the offer type selected in Screen 1.",
  sectionTitle = "Bundle Sumary",
  fields = FIELDS,
  products = PRODUCTS,
  summary = SUMMARY,
  ctaLabel = "Next",
  onContinue,
}: OfferDetailsScreenProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

  return (
    <section className="mx-auto flex w-full max-w-224.5 flex-col items-center gap-10 py-10">
      <div className="flex w-full flex-col items-start gap-10">
        <header className="flex w-full flex-col items-center gap-4">
          <h1 className="text-center font-poppins text-xl font-bold leading-none tracking-[-1px] text-[#1C1C1C]">
            {title}
          </h1>
          <p className="max-w-87 text-center font-poppins text-base leading-[150%] text-[#545454]/80">
            {subtitle}
          </p>
        </header>

        <Card>
          <section className="flex w-full max-w-188 flex-col gap-4">
            <h2 className="font-poppins text-xl font-medium leading-7.5 text-[#1C1C1C]">
              {fields[0]?.label}
            </h2>
            {fields.map((f, i) => (
              <Field
                key={f.id}
                field={f}
                font={i === 0 ? "font-inter" : "font-poppins"}
                value={values[f.id] ?? ""}
                onChange={(v) => setValues((prev) => ({ ...prev, [f.id]: v }))}
              />
            ))}
          </section>

          <section className="flex w-full flex-col gap-3">
            <div className="flex w-full flex-col gap-[11.79px]">
              <div className="flex w-full flex-col gap-4">
                <h3 className="flex h-8 items-center font-poppins text-xl font-bold leading-8 text-[#1C1C1C]">
                  {sectionTitle}
                </h3>
                <div
                  role="radiogroup"
                  aria-label={sectionTitle}
                  className="grid w-full grid-cols-1 gap-3 px-5 py-7.5 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {products.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      selected={selectedProduct === p.id}
                      onSelect={() => setSelectedProduct(p.id)}
                    />
                  ))}
                </div>
              </div>

              <dl className="flex w-full flex-col gap-[11.79px]">
                {summary.map((row) => (
                  <SummaryLine key={row.id} row={row} />
                ))}
              </dl>
            </div>
          </section>
        </Card>
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="flex h-14 w-87.5 max-w-full items-center justify-center rounded-[30px] bg-[#27AE60] px-7 font-poppins text-base text-white transition-colors hover:bg-[#219150] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27AE60] focus-visible:ring-offset-2"
      >
        {ctaLabel}
      </button>
    </section>
  );
}