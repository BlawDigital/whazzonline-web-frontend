import { CalendarDays, Clock3 } from "lucide-react";
import { localDateTime } from "./offerModels";
import type { OfferDraft } from "./OfferDetailsFields";
import { panelClass, primaryButton, RadioRow } from "./OfferShared";
export function OfferScheduleFields({
  draft: d,
  update,
  confirmed,
  onConfirmed,
  onConfirm,
}: {
  draft: OfferDraft;
  update: <K extends keyof OfferDraft>(key: K, value: OfferDraft[K]) => void;
  confirmed: boolean;
  onConfirmed: (v: boolean) => void;
  onConfirm: () => void;
}) {
  const start = d.scheduled ? new Date(`${d.date}T${d.time}`) : new Date();
  const end = new Date(start.getTime() + d.duration * 3600000);
  return (
    <div className={`${panelClass} space-y-8`}>
      <fieldset className="space-y-2">
        <legend className="mb-4 text-xs">
          How long should this offer run?
        </legend>
        {[24, 48, 72, 100].map((hours) => (
          <RadioRow
            key={hours}
            name="duration"
            value={String(hours)}
            checked={d.duration === hours}
            onChange={() => update("duration", hours)}
          >
            {hours} hours
          </RadioRow>
        ))}
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="mb-4 text-xs">Start time</legend>
        <RadioRow
          name="start"
          value="now"
          checked={!d.scheduled}
          onChange={() => update("scheduled", false)}
        >
          Start immediately when I publish
        </RadioRow>
        <RadioRow
          name="start"
          value="later"
          checked={d.scheduled}
          onChange={() => {
            update("scheduled", true);
            onConfirmed(false);
          }}
        >
          Schedule for later
        </RadioRow>
      </fieldset>
      {d.scheduled && !confirmed ? (
        <div className="rounded-2xl border border-[#eee] p-4">
          <h3 className="text-center text-sm font-semibold">
            Select Date & Time
          </h3>
          <p className="mb-5 mt-1 text-center text-xs text-gray-400">
            Choose your preferred date and time
          </p>
          <label className="block text-[10px] uppercase tracking-wider text-gray-400">
            Date
            <div className="mt-1 flex items-center gap-3 rounded-lg bg-[#f7f7f7] px-3">
              <CalendarDays size={19} className="text-gray-500" />
              <input
                className="min-h-12 min-w-0 flex-1 text-sm text-gray-700"
                type="date"
                min={localDateTime(new Date()).slice(0, 10)}
                value={d.date}
                onChange={(e) => update("date", e.target.value)}
              />
            </div>
          </label>
          <label className="mt-3 block text-[10px] uppercase tracking-wider text-gray-400">
            Time
            <div className="mt-1 flex items-center gap-3 rounded-lg bg-[#f7f7f7] px-3">
              <Clock3 size={19} className="text-gray-500" />
              <input
                className="min-h-12 min-w-0 flex-1 text-sm text-gray-700"
                type="time"
                value={d.time}
                onChange={(e) => update("time", e.target.value)}
              />
            </div>
          </label>
          <button
            type="button"
            className={`${primaryButton} mx-auto mt-4 flex`}
            onClick={onConfirm}
          >
            Confirm
          </button>
        </div>
      ) : (
        <div className="space-y-6 text-xs">
          {(d.scheduled
            ? [["Start time", start] as const, ["End time", end] as const]
            : [["End time", end] as const]
          ).map(([label, date]) => (
            <div key={label}>
              <p className="mb-3">{label}</p>
              <p>
                <span className="mr-3 text-gray-400">Date:</span>
                {date.toLocaleDateString("en-GB")}
              </p>
              <p className="mt-3">
                <span className="mr-3 text-gray-400">Time:</span>
                {date.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          ))}
          {d.scheduled && (
            <button
              type="button"
              onClick={() => onConfirmed(false)}
              className="text-green-700 underline"
            >
              Change date & time
            </button>
          )}
        </div>
      )}
    </div>
  );
}
