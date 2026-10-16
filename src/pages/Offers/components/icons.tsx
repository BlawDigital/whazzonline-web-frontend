import {
  BadgeCheck,
  ChevronRight,
  Gift,
  Heart,
  MapPin,
  Package,
  ShieldCheck,
  Tag,
  Truck,
  Zap,
   Search,
  SlidersHorizontal,
  
  type LucideProps,
} from 'lucide-react';

import {
  Radio, Calendar, ArrowRight2, Clock, TickCircle
} from 'iconsax-react';

type IconsaxProps = React.ComponentProps<typeof Radio>;
/** Gift — used in PromoSection */
export function GiftIcon(props: LucideProps) {
  return <Gift color="#C0C0C0" strokeWidth={1.15} {...props} />;
}

/** Lightning — used for the purple badge */
export function LightningIcon(props: LucideProps) {
  return <Zap color="#B10BFE" fill="#B10BFE" strokeWidth={0} {...props} />;
}

/** Tag — used for the blue badge */
export function TagIcon(props: LucideProps) {
  return <Tag color="#0B84FE" fill="#0B84FE" strokeWidth={0} {...props} />;
}

/** Package — used for the red badge */
export function PackageIcon(props: LucideProps) {
  return <Package color="#E93A0F" strokeWidth={2.2} {...props} />;
}

/** Truck — used for the green badge (mirrored via CSS in StoreRow) */
export function TruckIcon(props: LucideProps) {
  return <Truck color="#27AE60" strokeWidth={2.2} {...props} />;
}

/** Heart — used in card stats */
export function HeartIcon(props: LucideProps) {
  return <Heart color="rgba(68,68,68,.6)" fill="rgba(68,68,68,.6)" strokeWidth={0} {...props} />;
}

/** MapPin — used in card meta */
export function MapPinIcon(props: LucideProps) {
  return <MapPin color="rgba(68,68,68,.6)" strokeWidth={2} {...props} />;
}

/** ShieldCheck — used in card trust stat */
export function ShieldCheckIcon(props: LucideProps) {
  return <ShieldCheck color="rgba(68,68,68,.6)" strokeWidth={2} {...props} />;
}

/** SealCheck — verified tick used next to store name */
export function SealCheckIcon(props: LucideProps) {
  return (
    <BadgeCheck
      color="#0B84FE"
      fill="#0B84FE"
      strokeWidth={1.5}
      {...props}
    />
  );
}

/** Chevron — used in pagination (mirrored for "prev" via CSS) */
export function ChevronRightIcon(props: LucideProps) {
  return <ChevronRight color="#000" strokeWidth={1.8} {...props} />;
}
export function SearchIcon(props: LucideProps) {
  return <Search color="#4A5565" strokeWidth={2} {...props} />;
}

export function FilterIcon(props: LucideProps) {
  return <SlidersHorizontal color="#4A5565" strokeWidth={2} {...props} />;
}


/* ─── Radio icons ─── */
export function RadioCheckedIcon(props: IconsaxProps) {
  return (
    <Radio
      size={16}
      color="#27AE60"
      variant="Bold"
      {...props}
    />
  );
}

export function RadioUncheckedIcon(props: IconsaxProps) {
  return (
    <Radio
      size={16}
      color="#E7E7E7"
      variant="Linear"
      {...props}
    />
  );
}

export function CalendarIcon(props: IconsaxProps) {
  return <Calendar size={16} color="#1C1C1C" variant="Linear" {...props} />;
}

export function ClockIcon(props: IconsaxProps) {
  return <Clock size={16} color="#1C1C1C" variant="Linear" {...props} />;
}

export function ArrowRight(props: IconsaxProps) {
  return <ArrowRight2 size={16} color="#BBBBBB" variant="Linear" {...props} />
}


export function TickCircleIcon(props: IconsaxProps) {
  return <TickCircle size={65} color="#FFFFFF" variant="Bold" {...props} />;
}