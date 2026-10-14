import type { OfferType } from '../types/marketplace';

export const offerTypes: OfferType[] = [
  { id: 'flash-sale',     label: 'Flash Sale',     icon: 'tag',       tint: 'blue'   },
  { id: 'bundle-deal',    label: 'Bundle Deal',    icon: 'package',   tint: 'red'    },
  { id: 'free-delivery',  label: 'Free Delivery',  icon: 'truck',     tint: 'green'  },
  { id: 'lightning-deal', label: 'Lightning Deal', icon: 'lightning', tint: 'purple' },
];