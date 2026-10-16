'use client';

import { StepHeader } from '../../components/ui/StepHeadet';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { FormSection } from '../../components/ui/FormSection';
import { RadioRow } from '../../components/ui/RadioRow';
import {
  RadioCheckedIcon,
  RadioUncheckedIcon,
} from '../../components/icons';

/* ─── Types ─── */
type Duration  = '24 hours' | '48 hours' | '72 hours' | '100 hours';
type StartWhen = 'immediately' | 'later';

interface Props {
  duration: Duration;
  startWhen: StartWhen;
  date: string;
  time: string;
  onContinue: () => void;
  onBack?: () => void;
  continueLabel?: string;
}

const DURATION_OPTIONS: { id: Duration; label: string }[] = [
  { id: '24 hours',  label: '24 hours'  },
  { id: '48 hours',  label: '48 hours'  },
  { id: '72 hours',  label: '72 hours'  },
  { id: '100 hours', label: '100 hours' },
];

const START_OPTIONS: { id: StartWhen; label: string }[] = [
  { id: 'immediately', label: 'Start immediately when I publish' },
  { id: 'later',       label: 'Schedule for later' },
];

export function OfferScheduleReview({
  duration,
  startWhen,
  date,
  time,
  onContinue,
  onBack,
  continueLabel = 'Continue',
}: Props) {
  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const formattedTime = new Date(`2000-01-01T${time}`).toLocaleTimeString(
    'en-US',
    { hour: 'numeric', minute: '2-digit', hour12: true },
  );

  return (
    <>
      <StepHeader
        title="Review your schedule"
        subtitle="Confirm when this offer runs before publishing."
      />

      <div className="flex w-full flex-col items-end gap-10 rounded-5 border border-[#EAEAEA] p-9">
        {/* ── Section 1 — Frame 2147228411 : Duration ── */}
        <FormSection heading="How long should this offer run?">
          <div className="flex w-full flex-col items-start gap-2">
            {DURATION_OPTIONS.map(({ id, label }) => (
              <RadioRow
                key={id}
                label={label}
                selected={duration === id}
                onSelect={() => {}}
                icon={
                  duration === id ? (
                    <RadioCheckedIcon size={16} />
                  ) : (
                    <RadioUncheckedIcon size={16} />
                  )
                }
              />
            ))}
          </div>
        </FormSection>

        {/* ── Section 2 — Frame 2147228412 : Start behavior ── */}
        <FormSection heading="Start time">
          <div className="flex w-full flex-col items-start gap-2">
            {START_OPTIONS.map(({ id, label }) => (
              <RadioRow
                key={id}
                label={label}
                selected={startWhen === id}
                onSelect={() => {}}
                icon={
                  startWhen === id ? (
                    <RadioCheckedIcon size={16} />
                  ) : (
                    <RadioUncheckedIcon size={16} />
                  )
                }
              />
            ))}
          </div>
        </FormSection>

        {/* ── Section 3 — Frame 2147227678 : Date & Time ── */}
        <FormSection heading="Start time">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-4 font-body text-sm leading-6.5">
              <span className="w-10 text-[#B2B2B2]">Date:</span>
              <span className="text-[#1C1C1C]">{formattedDate}</span>
            </div>
            <div className="flex items-center gap-4 font-body text-sm leading-6.5">
              <span className="w-10 text-[#B2B2B2]">Time:</span>
              <span className="text-[#1C1C1C]">{formattedTime}</span>
            </div>
          </div>
        </FormSection>

        {/* ── Section 4 — Frame 2147228413 : Duration summary ── */}
        <FormSection heading="End time">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-4 font-body text-sm leading-6.5">
              <span className="w-10 text-[#B2B2B2]">Date:</span>
              <span className="text-[#1C1C1C]">{formattedDate}</span>
            </div>
            <div className="flex items-center gap-4 font-body text-sm leading-6.5">
              <span className="w-10 text-[#B2B2B2]">Time:</span>
              <span className="text-[#1C1C1C]">
                {startWhen === 'immediately' ? 'Immediately' : formattedTime}
              </span>
            </div>
          </div>
        </FormSection>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-center gap-4">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex h-14 items-center justify-center rounded-7.5 border border-[#EAEAEA] px-8 font-body text-base leading-6 text-[#1C1C1C] transition-colors hover:bg-[#F4F4F4]"
          >
            Back
          </button>
        )}

        <PrimaryButton width="sm" onClick={onContinue}>
          {continueLabel}
        </PrimaryButton>
      </div>
    </>
  );
}