'use client';

import { useState } from 'react';
import { StepLayout } from '../../components/ui/StepLayout';
import { StepHeader } from '../../components/ui/StepHeader';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { FormSection } from '../../components/ui/FormSection';
import { RadioRow } from '../../components/ui/RadioRow';
import {
  RadioCheckedIcon,
  RadioUncheckedIcon,
  CalendarIcon,
  ClockIcon,
  ChevronRightIcon,
} from '../../components/icons';

/* ─── Types ─── */
type Duration  = '24 hours' | '48 hours' | '72 hours' | '100 hours';
type StartWhen = 'immediately' | 'later';

interface Props {
  initialDuration?: Duration;
  initialStartWhen?: StartWhen;
  initialDate?: string;
  initialTime?: string;
  onContinue?: (payload: {
    duration: Duration;
    startWhen: StartWhen;
    date: string;
    time: string;
  }) => void;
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

const getTodayDate = () => {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60_000).toISOString().slice(0, 10);
};

const getCurrentTime = () => {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
};

export function OfferSchedule({
  initialDuration = '24 hours',
  initialStartWhen = 'immediately',
  initialDate = getTodayDate(),
  initialTime = getCurrentTime(),
  onContinue,
  continueLabel = 'Continue',
}: Props) {
  const [duration, setDuration] = useState<Duration>(initialDuration);
  const [startWhen, setStartWhen] = useState<StartWhen>(initialStartWhen);

  /* Value-only — no setters needed since this view is read-only */
  const [date] = useState<string>(initialDate);
  const [time] = useState<string>(initialTime);

  /* Formatted values */
  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const formattedTime = new Date(`2000-01-01T${time}`).toLocaleTimeString(
    'en-US',
    { hour: 'numeric', minute: '2-digit', hour12: true },
  );

  const currentDate = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const submit = () => onContinue?.({ duration, startWhen, date, time });

  return (
    <StepLayout maxWidth="lg">
      <StepHeader
        title="Schedule your offer"
        subtitle="Choose when buyers can start and stop seeing this offer."
      />

      <div className="flex w-full flex-col items-end gap-10 rounded-5 border border-[#EAEAEA] p-9">
        {/* Duration */}
        <FormSection heading="How long should this offer run?">
          <div className="flex w-full flex-col items-start gap-2">
            {DURATION_OPTIONS.map(({ id, label }) => (
              <RadioRow
                key={id}
                label={label}
                selected={duration === id}
                onSelect={() => setDuration(id)}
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

        {/* Start behavior */}
        <FormSection heading="Start time">
          <div className="flex w-full flex-col items-start gap-2">
            {START_OPTIONS.map(({ id, label }) => (
              <RadioRow
                key={id}
                label={label}
                selected={startWhen === id}
                onSelect={() => setStartWhen(id)}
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

        {/* Immediate → compact summary */}
        {startWhen === 'immediately' && (
          <FormSection heading="Date & time">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-4 font-body text-sm leading-6.5">
                <span className="w-10 text-[#B2B2B2]">Date:</span>
                <span className="text-[#1C1C1C]">{currentDate}</span>
              </div>
              <div className="flex items-center gap-4 font-body text-sm leading-6.5">
                <span className="w-10 text-[#B2B2B2]">Time:</span>
                <span className="text-[#1C1C1C]">Immediately</span>
              </div>
            </div>
          </FormSection>
        )}

        {/* Later → Frame 2147227709 picker panel */}
        {startWhen === 'later' && (
          <div className="flex w-full flex-col items-center gap-5 rounded-5 border border-[#EAEAEA] p-5">
            <div className="flex w-full flex-col items-center gap-1.5">
              <h3 className="font-body text-base font-semibold leading-[120%] tracking-[-0.5px] text-[#1C1C1C]">
                Select Date &amp; Time
              </h3>
              <p className="text-center font-body text-sm leading-[150%] text-[rgba(84,84,84,0.6)]">
                Choose your preferred date and time
              </p>
            </div>

            <div className="flex w-full flex-col items-start gap-3">
              {/* Date row */}
              <div className="flex w-full flex-col items-start gap-1.5">
                <span className="font-body text-xs font-medium uppercase leading-4.5 tracking-[0.5px] text-[#8A8A8A]">
                  Date
                </span>
                <button
                  type="button"
                  className="flex h-13 w-full items-center gap-3 rounded-3 bg-[#F8F8F8] px-4 text-left transition-colors hover:bg-[#F2F2F2]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2 bg-[#EFEFEF]">
                    <CalendarIcon size={16} />
                  </span>
                  <span className="flex flex-1 flex-col gap-px">
                    <span className="font-body text-[15px] font-medium leading-[120%] text-[#1C1C1C]">
                      {formattedDate}
                    </span>
                    <span className="font-body text-[11px] leading-none text-[#A0A0A0]">
                      Tap to change date
                    </span>
                  </span>
                  <ChevronRightIcon size={16} />
                </button>
              </div>

              {/* Time row */}
              <div className="flex w-full flex-col items-start gap-1.5">
                <span className="font-body text-xs font-medium uppercase leading-4.5 tracking-[0.5px] text-[#8A8A8A]">
                  Time
                </span>
                <button
                  type="button"
                  className="flex h-13 w-full items-center gap-3 rounded-3 bg-[#F8F8F8] px-4 text-left transition-colors hover:bg-[#F2F2F2]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2 bg-[#EFEFEF]">
                    <ClockIcon size={16} />
                  </span>
                  <span className="flex flex-1 flex-col gap-px">
                    <span className="font-body text-[15px] font-medium leading-[120%] text-[#1C1C1C]">
                      {formattedTime}
                    </span>
                    <span className="font-body text-[11px] leading-none text-[#A0A0A0]">
                      Tap to change time
                    </span>
                  </span>
                  <ChevronRightIcon size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-center">
        <PrimaryButton width="sm" onClick={submit}>
          {continueLabel}
        </PrimaryButton>
      </div>
    </StepLayout>
  );
}