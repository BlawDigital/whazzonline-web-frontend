import type { StoreListItem } from '../../types/marketplace';
import { LightningIcon, PackageIcon, TagIcon, TruckIcon } from '../../components/icons';

const tintClass: Record<StoreListItem['badge']['variant'], string> = {
  purple: 'bg-[rgba(177,11,254,0.06)]',
  blue:   'bg-[rgba(11,132,254,0.06)]',
  red:    'bg-[rgba(233,58,15,0.06)]',
  green:  'bg-[rgba(39,174,96,0.06)]',
};

const iconMap = {
  lightning: LightningIcon,
  tag:       TagIcon,
  package:   PackageIcon,
  truck:     TruckIcon,
} as const;

interface Props {
  store: StoreListItem;
}

export function StoreRow({ store }: Props) {
  const Icon = iconMap[store.badge.icon];
  const isTruck = store.badge.icon === 'truck';

  return (
    // Frame 2147227954 / 2147228525 / 2147228526 / 2147228527
    <article className="flex items-center gap-4 border-l border-white/10">
      {/* Frame 2147228541 + 2147228439 — the stacked ellipses collapse
          into a single circular avatar with a 4px green ring */}
      <div className="flex h-39.25 w-39.25 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#27AE60] bg-[#D9D9D9]">
        <span
          className="block h-35 w-35 rounded-full bg-[#F4F4F4] bg-cover bg-center"
          style={{ backgroundImage: store.avatarGradient }}
        />
      </div>

      {/* Frame 2147227952 — info column, right-aligned */}
      <div className="flex flex-col items-end justify-center gap-2">
        <h3 className="whitespace-nowrap font-body text-xl font-semibold leading-5 text-black">
          {store.name}
        </h3>

        {/* Frame 2147227980 — badge row */}
        <div className="flex items-center justify-center gap-2">
          <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${tintClass[store.badge.variant]}`}
          >
            <Icon
              className={`block h-3.25 w-3.25 ${isTruck ? '-scale-x-100' : ''}`}
              aria-hidden="true"
            />
          </span>
          <span className="whitespace-nowrap font-body text-base font-medium leading-none tracking-[-1px] text-[#1C1C1C]">
            {store.badge.label}
          </span>
        </div>

        <span className="whitespace-nowrap text-right font-body text-sm font-semibold leading-3.75 text-[#27AE60]">
          {store.hoursLeft} hrs Left
        </span>
      </div>
    </article>
  );
}