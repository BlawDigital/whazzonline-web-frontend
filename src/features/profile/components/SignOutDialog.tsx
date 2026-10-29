import { LogOut, X } from "lucide-react";
export function SignOutDialog({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="sign-out-title"
        aria-describedby="sign-out-description"
        className="relative w-full max-w-md rounded-[22px] bg-white p-7 text-center shadow-xl sm:p-9"
      >
        <button
          onClick={onCancel}
          aria-label="Close sign out confirmation"
          className="absolute right-5 top-5 text-gray-500"
        >
          <X size={20} />
        </button>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f5f5f5]">
          <LogOut size={27} className="text-gray-600" />
        </div>
        <h2 id="sign-out-title" className="mt-5 text-xl font-semibold">
          Sign Out?
        </h2>
        <p
          id="sign-out-description"
          className="mt-2 text-sm text-gray-500 max-w-[280px] mx-auto"
        >
          Are you sure you want to log out of your account?
        </p>
        <div className="mt-8 grid gap-3">
          <button
            autoFocus
            onClick={onCancel}
            className="rounded-full bg-[#f4f4f4] py-3 text-sm font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="rounded-full bg-[#1f1f1f] py-3 text-sm font-medium text-white"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
