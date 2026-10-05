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
    <dialog ref={ref} className="seller-dialog" onCancel={onClose}>
      <div className="seller-dialog-heading">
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
        <label className="notification-setting" key={key}>
          <span>{label}</span>
          <input
            type="checkbox"
            checked={settings[key]}
            onChange={(e) => onChange({ ...settings, [key]: e.target.checked })}
          />
        </label>
      ))}
      <button className="seller-button green" disabled={busy} onClick={onSave}>
        {busy ? "Saving…" : "Save settings"}
      </button>
    </dialog>
  );
}
