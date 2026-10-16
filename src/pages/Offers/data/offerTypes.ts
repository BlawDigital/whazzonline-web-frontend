import type { OfferType } from '../types/marketplace';

export const offerTypes: OfferType[] = [
  { id: 'price-discount',     label: 'Price Discount',     icon: 'tag',       tint: 'blue'   },
  { id: 'bundle-deal',    label: 'Bundle Deal',    icon: 'package',   tint: 'red'    },
  { id: 'free-delivery',  label: 'Free or Reduced Delivery',  icon: 'truck',     tint: 'green'  },
  { id: 'flash-sales', label: 'Flash Sales', icon: 'lightning', tint: 'purple' },
];