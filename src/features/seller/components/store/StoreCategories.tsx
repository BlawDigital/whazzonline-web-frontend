import { useState } from "react";
import { sellerRequest } from "../../api/sellerApi";
const names = [
  "Men Fashion",
  "Women Fashion",
  "Phone & Computing",
  "Consumer Electronics",
  "Home & Gardens",
  "Beauty & Health",
  "Baby, Kids & Toys",
  "Shoe",
  "Sweat-shirt",
  "Cap",
];
export function StoreCategories({
  userId,
  token,
  categories,
  onSaved,
}: {
  userId: string;
  token: string;
  categories: { id: string; name: string }[];
  onSaved: () => void;
}) {
  const [name, setName] = useState(names[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function change(id?: string) {
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/vendors/${userId}/categories${id ? `/${id}` : ""}`,
        token,
        id ? "DELETE" : "POST",
        id ? undefined : { name },
      );
      onSaved();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update categories.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="seller-tab-content">
      <h2>Store categories</h2>
      <div className="flex flex-wrap gap-3">
        {categories.map((item) => (
          <span key={item.id}>
            {item.name}{" "}
            <button
              aria-label={`Remove ${item.name}`}
              disabled={busy}
              onClick={() => void change(item.id)}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <form
        className="flex flex-wrap gap-3 mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          void change();
        }}
      >
        <select
          aria-label="Category to add"
          value={name}
          onChange={(e) => setName(e.target.value)}
        >
          {names.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <button className="seller-button green" disabled={busy}>
          Add category
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
