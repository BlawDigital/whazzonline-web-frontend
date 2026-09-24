import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

type PasswordFieldProps = {
  autoComplete: "current-password" | "new-password";
  label: string;
  onChange: (value: string) => void;
  placeholder: string;
  value: string;
};

export function PasswordField({
  autoComplete,
  label,
  onChange,
  placeholder,
  value,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block text-[9px] text-ink">
      {label}
      <span className="mt-2 flex h-12 items-center rounded-control bg-white px-3 focus-within:ring-2 focus-within:ring-brand">
        <input
          autoComplete={autoComplete}
          className="h-full min-w-0 flex-1 bg-transparent text-[11px] text-ink outline-none placeholder:text-ink-subtle"
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          type={visible ? "text" : "password"}
          value={value}
        />
        <button
          aria-label={visible ? "Hide password" : "Show password"}
          className="rounded-full p-2 text-ink-muted hover:bg-surface-muted"
          onClick={() => setVisible((current) => !current)}
          type="button"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </span>
    </label>
  );
}
