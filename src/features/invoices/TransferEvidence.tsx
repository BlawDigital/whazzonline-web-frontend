import { API_BASE_URL } from "../../core/api/config";
import { useState } from "react";
import { useAppSelector } from "../../app/hooks";
import { sessionFetch } from "../../core/api/sessionFetch";
import { invoiceToken } from "./invoiceApi";
export function TransferEvidence({
  invoiceId,
  files,
}: {
  invoiceId: string;
  files: { id: string; name: string }[];
}) {
  const token = useAppSelector((state) => state.auth.accessToken);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function download(file: { id: string; name: string }) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const guest = invoiceToken(invoiceId);
      const response = await sessionFetch(
        `${API_BASE_URL}/invoices/${encodeURIComponent(invoiceId)}/evidence/${encodeURIComponent(file.id)}`,
        {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(guest ? { "x-invoice-token": guest } : {}),
          },
        },
      );
      if (!response.ok)
        throw new Error("Unable to open transfer evidence. Please retry.");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to open evidence.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mt-2 grid gap-2">
      {files.map((file) => (
        <button
          key={file.id}
          disabled={busy}
          onClick={() => void download(file)}
          className="text-left text-xs text-green-700 underline"
        >
          {busy ? "Opening…" : `Open evidence: ${file.name}`}
        </button>
      ))}
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
