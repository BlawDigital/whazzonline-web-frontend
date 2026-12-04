import { ShoppingBag, Store, Tag } from "lucide-react";
import { useState } from "react";
import { Button } from "../../../shared/components/Button";
import { TextLink } from "../../../shared/components/TextLink";
import { ROLE_OPTIONS } from "../constants/onboarding";
import type { OnboardingRole, RoleOption } from "../types/onboarding";
type RoleSelectionPageProps = {
  onContinue: () => void;
  onSelect: (role: OnboardingRole) => void;
  onSignIn: () => void;
  selectedRole: OnboardingRole | null;
};

const icons = { bag: ShoppingBag, tag: Tag, store: Store };
function RoleCard({
  option,
  selected,
  onSelect,
}: {
  option: RoleOption;
  selected: boolean;
  onSelect: () => void;
}) {
  const Icon = icons[option.icon];

  return (
    <button
      aria-pressed={selected}
      className={`min-h-48 rounded-card border bg-white p-6 text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${selected ? "border-brand ring-1 ring-brand" : "border-transparent"}`}
      onClick={onSelect}
      type="button"
    >
      <span
        className={`grid h-8 w-8 place-items-center rounded-md ${option.accentClass}`}
      >
        <Icon className="h-4 w-4" strokeWidth={2.2} />
      </span>
      <strong className="mt-7 block text-[15px] font-medium tracking-[-0.02em] text-ink">
        {option.title}
      </strong>
      <span className="mt-3 block text-[15px] leading-[1.65] text-ink-muted">
        {option.description}
      </span>
    </button>
  );
}
export function RoleSelectionPage({
  onContinue,
  onSelect,
  onSignIn,
  selectedRole,
}: RoleSelectionPageProps) {
  const [businessNotice, setBusinessNotice] = useState(false);

  return (
    <div className="flex min-h-dvh flex-1 flex-col px-7 pb-10 pt-28 sm:min-h-[calc(100dvh-24px)] sm:px-[6.5vw] sm:pt-28">
      <div className="mx-auto w-full max-w-310">
        <h1 className="text-[28px] font-medium tracking-[-0.04em] text-ink sm:text-[32px]">
          Welcome to Whazzonline
        </h1>
        <p className="mt-2 text-[15px] text-ink-muted">
          How would you like to use Whazzonline?
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-3 sm:gap-5">

          {ROLE_OPTIONS.map((option) => (
            <RoleCard
              key={option.id}
              // onSelect={() => onSelect(option.id)}
              onSelect={() => {
                if (option.id === "business") {
                  setBusinessNotice(true);
                  return;
                }

                setBusinessNotice(false);
                onSelect(option.id);
              }}
              option={option}
              selected={selectedRole === option.id}
            />
          ))}
        </div>
        {businessNotice && (
          <p
            role="status"
            className="mt-4 text-center text-sm font-medium text-amber-600"
          >
            Business accounts are coming soon! Stay tuned.
          </p>
        )}

        <div className="mt-8 flex flex-col-reverse items-center justify-between gap-6 sm:flex-row">
          <p className="text-[15px] text-ink">
            Already have an account?{" "}
            <TextLink onClick={onSignIn}>Sign In</TextLink>
          </p>
          <Button
            className="sm:max-w-77.5"
            disabled={!selectedRole}
            onClick={onContinue}
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
