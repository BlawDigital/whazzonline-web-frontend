import { useRef } from "react";

type OtpCodeInputProps = {
  length?: number;
  onChange: (value: string) => void;
  value: string;
};

export function OtpCodeInput({
  length = 6,
  onChange,
  value,
}: OtpCodeInputProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, index) => value[index] ?? "");

  const updateDigit = (index: number, next: string) => {
    const digit = next.replace(/\D/g, "").slice(-1);
    const updated = [...digits];
    updated[index] = digit;
    onChange(updated.join("").slice(0, length));
    if (digit && index < length - 1) inputs.current[index + 1]?.focus();
  };

  const pasteCode = (input: string) => {
    const pasted = input.replace(/\D/g, "").slice(0, length);
    if (pasted.length < 2) return;
    onChange(pasted);
    inputs.current[Math.min(pasted.length, length) - 1]?.focus();
  };

  return (
    <div
      className="flex justify-center gap-2"
      onPaste={(event) => pasteCode(event.clipboardData.getData("text"))}
    >
      {digits.map((digit, index) => (
        <input
          aria-label={`Verification digit ${index + 1}`}
          className="h-11 w-10 rounded-md bg-surface-subtle text-center text-sm font-medium text-ink outline-none focus:ring-2 focus:ring-brand"
          inputMode="numeric"
          key={index}
          maxLength={1}
          onChange={(event) => updateDigit(index, event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !digit && index > 0)
              inputs.current[index - 1]?.focus();
          }}
          ref={(element) => {
            inputs.current[index] = element;
          }}
          value={digit}
        />
      ))}
    </div>
  );
}
