import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { NotificationSettings } from "../../types/notifications";
export function NotificationSettingsDialog({
  settings,
  onChange,
  onSave,
  onClose,
  busy,
}: {
  settings: NotificationSettings;
  onChange: (value: NotificationSettings) => void;
  onSave: () => void;
  onClose: () => void;
  busy: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] seller-dialog [border:1px_solid_#eee] rounded-[22px] p-[28px] [width:min(520px,_calc(100vw_-_32px))] max-h-[85vh] overflow-auto [color:#222] [box-shadow:0_15px_80px_#0002] [&::backdrop]:[background:#0005] [&_h2]:text-[20px] [&_h2]:font-semibold [&_>_p]:text-[13px] [&_>_p]:[color:#777] [&_>_p]:mb-[15px] [&_>_.seller-button]:w-[100%] [&_>_.seller-button]:mt-[20px]"
      onCancel={onClose}
    >
      <div className="seller-dialog-heading flex items-center justify-between gap-[20px] mb-[16px]">
        <h2>Notification Settings</h2>
        <button aria-label="Close settings" onClick={onClose}>
          <X />
        </button>
      </div>
      {(
        [
          ["orders", "Orders"],
          ["priceSuggestions", "Price Suggestions"],
          ["inventoryAlerts", "Inventory Alerts"],
        ] as const
      ).map(([key, label]) => (
        <label
          className="notification-setting flex items-center justify-between [padding:17px_0] [border-bottom:1px_solid_#eee] [&_input]:[accent-color:#22b164] [&_input]:w-[18px] [&_input]:h-[18px]"
          key={key}
        >
          <span>{label}</span>
          <input
            type="checkbox"
            checked={settings[key]}
            onChange={(e) => onChange({ ...settings, [key]: e.target.checked })}
          />
        </label>
      ))}
      <button
        className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
        disabled={busy}
        onClick={onSave}
      >
        {busy ? "Saving…" : "Save settings"}
      </button>
    </dialog>
  );
}
