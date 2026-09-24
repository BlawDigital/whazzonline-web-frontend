type ErrorMessageProps = { message?: string | null };

export function ErrorMessage({ message }: ErrorMessageProps) {
  if (!message) return null;
  return (
    <p className="mt-2 text-[10px] leading-relaxed text-red-600" role="alert">
      {message}
    </p>
  );
}
