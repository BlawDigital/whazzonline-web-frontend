import { useEffect, useState } from "react";
import { useAppSelector } from "../../app/hooks";
import { sellerRequest } from "../seller/api/sellerApi";
type Aisle = { id: string; name: string; parentId?: string | null };
export function MerchantAisles({
  merchantId,
  business,
  onSelect,
}: {
  merchantId: string;
  business: boolean;
  onSelect?: (names: string[]) => void;
}) {
  const token = useAppSelector((state) => state.auth.accessToken) || "";
  const [rows, setRows] = useState<Aisle[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    const abort = new AbortController();
    sellerRequest<Aisle[]>(
      `/merchants/${merchantId}/aisles`,
      token,
      "GET",
      undefined,
      abort.signal,
    )
      .then(setRows)
      .catch((cause) => {
        if (!abort.signal.aborted) setError(cause.message);
      });
    return () => abort.abort();
  }, [merchantId, token]);
  function path(row: Aisle, seen = new Set<string>()): string {
    if (seen.has(row.id)) return row.name;
    seen.add(row.id);
    const parent = rows.find((item) => item.id === row.parentId);
    return parent ? `${path(parent, seen)} / ${row.name}` : row.name;
  }
  function select(row: Aisle) {
    const ids = new Set([row.id]);
    for (let n = 0; n < rows.length; n++)
      rows.forEach((item) => {
        if (item.parentId && ids.has(item.parentId)) ids.add(item.id);
      });
    onSelect?.(
      rows.filter((item) => ids.has(item.id)).map((item) => item.name),
    );
  }
  return (
    <section className="my-5">
      <details>
        <summary className="cursor-pointer rounded-full border border-gray-200 px-5 py-3 text-green-700">
          {business ? "Browse aisles" : "Browse categories"} ↓
        </summary>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {rows.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
            >
              <button onClick={() => select(row)}>{path(row)}</button>
            </div>
          ))}
        </div>
      </details>
      {error && (
        <p role="alert" className="mt-3 text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}
