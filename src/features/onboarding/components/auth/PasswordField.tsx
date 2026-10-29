import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
type PasswordFieldProps = {
  autoComplete: "current-password" | "new-password";
  label: string;
  onChange: (value: string) => void;
  placeholder: string;
  value: string;
  className?: string;
};
export function PasswordField({
  autoComplete,
  label,
  onChange,
  placeholder,
  value,
  className = "",
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block text-[15px] text-ink">
      {label}

      <span
        className={`mt-2 flex h-14 w-full items-center rounded-xl bg-white px-4 focus-within:ring-2 focus-within:ring-brand ${className}`}
      >
        <input
          autoComplete={autoComplete}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-[#17212b] outline-none placeholder:text-[#59636f]"
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          type={visible ? "text" : "password"}
          value={value}
        />

        <button
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="rounded-full p-2 text-ink-muted hover:bg-surface-muted"
          onClick={() => setVisible((current) => !current)}
          type="button"
        >
          {visible ? (
            <EyeOff className="h-5 w-5" />
          ) : (
            <Eye className="h-5 w-5" />
          )}
        </button>
      </span>
    </label>
  );
}
