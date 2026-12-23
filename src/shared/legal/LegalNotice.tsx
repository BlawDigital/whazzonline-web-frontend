import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { signupPolicies, type SignupPolicyKey } from "./signupPolicies";

function PolicyReader({
  policy,
  onClose,
}: {
  policy: SignupPolicyKey;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const document = signupPolicies[policy];
  useEffect(() => {
    const element = dialog.current;
    const overflow = window.document.body.style.overflow;
    element?.showModal();
    window.document.body.style.overflow = "hidden";
    return () => {
      element?.close();
      window.document.body.style.overflow = overflow;
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-auto h-[min(88dvh,900px)] max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-3xl overflow-hidden rounded-2xl border-0 bg-white p-0 text-ink shadow-2xl backdrop:bg-black/55 backdrop:backdrop-blur-sm"
    >
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#085E55]/10 bg-[#eef8f3] px-5 py-4 sm:px-8 sm:py-5">
          <h2
            id={titleId}
            className="text-lg font-semibold text-[#085E55] sm:text-2xl"
          >
            {document.label}
          </h2>
          <button
            autoFocus
            type="button"
            aria-label={`Close ${document.label}`}
            onClick={onClose}
            className="grid size-11 shrink-0 place-items-center rounded-full text-[#085E55] hover:bg-[#085E55]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#085E55]"
          >
            <X size={22} />
          </button>
        </header>
        <article
          tabIndex={0}
          aria-label={document.title}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain break-words px-5 pb-8 pt-2 text-sm leading-7 text-slate-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#085E55] sm:px-8 sm:text-base sm:leading-8"
        >
          {document.blocks.map((block, index) => {
            if (block.kind === "heading")
              return block.level === 1 ? null : (
                <h3
                  key={index}
                  className="mb-3 mt-7 text-lg font-semibold leading-snug text-ink sm:text-xl"
                >
                  {block.text}
                </h3>
              );
            if (block.kind === "table")
              return (
                <div
                  key={index}
                  className="my-5 overflow-x-auto rounded-xl border border-slate-200"
                  tabIndex={0}
                  role="region"
                  aria-label="Policy table. Scroll horizontally to read all columns."
                >
                  <table className="w-full min-w-[480px] border-collapse text-left text-sm leading-6">
                    <thead className="bg-[#eef8f3] text-[#085E55]">
                      <tr>
                        {block.rows[0].map((cell, i) => (
                          <th
                            key={i}
                            scope="col"
                            className="border-b border-slate-200 px-4 py-3 font-semibold"
                          >
                            {cell}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.slice(1).map((row, i) => (
                        <tr
                          key={i}
                          className="border-b border-slate-100 align-top last:border-0 even:bg-slate-50"
                        >
                          {row.map((cell, j) => (
                            <td
                              key={j}
                              className="min-w-32 max-w-sm whitespace-pre-line px-4 py-3"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            return (
              <p
                key={index}
                className={`my-3 whitespace-pre-line ${block.kind === "listItem" ? "ml-5 list-item list-disc" : ""}`}
              >
                {block.text}
              </p>
            );
          })}
        </article>
      </div>
    </dialog>
  );
}

export function LegalNotice({ className = "" }: { className?: string }) {
  const [policy, setPolicy] = useState<SignupPolicyKey | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const close = () => {
    setPolicy(null);
    trigger.current?.focus();
  };
  const link = (key: SignupPolicyKey) => (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={(event) => {
        trigger.current = event.currentTarget;
        setPolicy(key);
      }}
      className="cursor-pointer rounded-sm font-medium text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      {signupPolicies[key].label}
    </button>
  );
  return (
    <>
      <p className={className}>
        By continuing, you agree to our {link("terms")} and {link("privacy")}.
      </p>
      {policy && <PolicyReader key={policy} policy={policy} onClose={close} />}
    </>
  );
}
