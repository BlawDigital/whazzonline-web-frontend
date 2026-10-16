'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { Image } from 'iconsax-react';
import { StepLayout } from '../../components/ui/StepLayout';
import { StepHeader } from '../../components/ui/StepHeader';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import ProgressBar from '../../components/ui/ProgressBar';

const TITLE_MAX = 60;
const DESC_MAX = 200;
const MAX_IMAGES = 5;

interface Props {
  initialTitle?: string;
  initialDescription?: string;
  initialImages?: string[];
  onContinue?: (payload: {
    title: string;
    description: string;
    images: string[];
  }) => void;
  onBack?: () => void;
  continueLabel?: string;
}

export function OfferMarketing({
  initialTitle = '',
  initialDescription = '',
  initialImages = [],
  onContinue,
  onBack,
  continueLabel = 'Continue',
}: Props) {
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [images, setImages] = useState<string[]>(initialImages);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    // Preview URLs — replace with real upload when the API is ready
    const previews = files.slice(0, MAX_IMAGES - images.length).map((f) =>
      URL.createObjectURL(f),
    );
    setImages((prev) => [...prev, ...previews].slice(0, MAX_IMAGES));
    e.target.value = '';
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <StepLayout maxWidth="lg">
        <ProgressBar currentStep={3} totalSteps={5} />
      <StepHeader
        title="Create your offer content "
        subtitle="This is what buyers will see when they discover your offer on the marketplace and offers feed."
        subtitleWidth="w-124"
      />

      {/* Bordered panel — Frame 2147228412 */}
      <div className="flex w-full flex-col items-end gap-10 rounded-5 border border-[#EAEAEA] p-9">
        {/* ── Title — Frame 2147227675 ── */}
        <div className="flex w-full flex-col items-start gap-2">
          <label
            htmlFor="offer-title"
            className="w-full font-body text-sm leading-6.5 text-[#1C1C1C]"
          >
            Offer title
          </label>

          <div className="relative flex h-13.75 w-full items-center rounded-2.5 bg-[#F4F4F4]">
            <input
              id="offer-title"
              type="text"
              value={title}
              maxLength={TITLE_MAX}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Weekend Flash Sale — 30% off"
              className="w-full bg-transparent px-4 font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0]"
            />
            <span className="absolute right-4 font-body text-xs leading-[150%] text-[rgba(84,84,84,0.8)]">
              {title.length}/{TITLE_MAX}
            </span>
          </div>
        </div>

        {/* ── Description — Frame 2147227679 ── */}
        <div className="flex w-full flex-col items-start gap-2">
          <label
            htmlFor="offer-description"
            className="w-full font-body text-sm leading-6.5 text-[#1C1C1C]"
          >
            Description
          </label>

          <div className="relative flex w-full rounded-2.5 bg-[#F4F4F4]">
            <textarea
              id="offer-description"
              value={description}
              maxLength={DESC_MAX}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell buyers what makes this offer worth their attention."
              rows={5}
              className="w-full resize-none bg-transparent px-4 pb-8 pt-3.5 font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0]"
            />
            <span className="absolute bottom-3 right-4 font-body text-xs leading-[150%] text-[rgba(84,84,84,0.8)]">
              {description.length}/{DESC_MAX}
            </span>
          </div>
        </div>

        {/* ── Photos — Frame 2147227950 ── */}
        <div className="flex w-full flex-col items-start gap-4">
          <span className="w-full font-body text-sm leading-6.5 text-[#1C1C1C]">
            Photos (up to {MAX_IMAGES})
          </span>

          <div className="flex flex-row items-center gap-3">
            {/* Upload tile — Frame 1171278020 */}
            {images.length < MAX_IMAGES && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-22.5 w-25 shrink-0 flex-col items-center justify-center gap-2 rounded-2.5 bg-[#F8F8F8] transition-colors hover:bg-[#F0F0F0]"
              >
                <Image
                  size={24}
                  color="rgba(84,84,84,0.5)"
                  variant="Linear"
                />
                <span className="font-ui text-xs font-bold leading-3.75 text-[rgba(68,68,68,0.6)]">
                  Add photo
                </span>
              </button>
            )}

            {/* Uploaded previews — Frame 2147227896/97/98… */}
            {images.map((url, i) => (
              <div
                key={url + i}
                className="group relative h-22.5 w-25 shrink-0 overflow-hidden rounded-2.5 bg-cover bg-center"
                style={{ backgroundImage: `url(${url})` }}
              >
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  aria-label="Remove image"
                  className="absolute right-1 top-1 hidden h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white transition-opacity group-hover:flex"
                >
                  ×
                </button>
              </div>
            ))}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleFiles}
            />
          </div>
        </div>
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

        <PrimaryButton
          width="sm"
          onClick={() => onContinue?.({ title, description, images })}
          disabled={!title.trim()}
        >
          {continueLabel}
        </PrimaryButton>
      </div>
    </StepLayout>
  );
}