import type { FeaturedStore, StoreListItem } from '../types/marketplace';

/* ─────────────────────────────────────────────────────────────
   Vertical store list — Frame 2147228526
   (unchanged, still the "active stores with countdown" rows)
   ───────────────────────────────────────────────────────────── */
export const storeList: StoreListItem[] = [
  {
    id: 's1',
    name: 'Oden Store',
    avatarGradient: 'linear-gradient(135deg,#e0e0e0,#cfcfcf)',
    badge: { variant: 'purple', label: 'Verified', icon: 'lightning' },
    hoursLeft: 18,
  },
  {
    id: 's2',
    name: 'Oden Store',
    avatarGradient: 'linear-gradient(135deg,#e4e4e4,#d2d2d2)',
    badge: { variant: 'blue', label: 'Best Seller', icon: 'tag' },
    hoursLeft: 24,
  },
  {
    id: 's3',
    name: 'Bimpe Couture',
    avatarGradient: 'linear-gradient(135deg,#e8e8e8,#d6d6d6)',
    badge: { variant: 'red', label: 'New Arrival', icon: 'package' },
    hoursLeft: 24,
  },
  {
    id: 's4',
    name: 'Oden Store',
    avatarGradient: 'linear-gradient(135deg,#e2e2e2,#d0d0d0)',
    badge: { variant: 'green', label: 'Fast Delivery', icon: 'truck' },
    hoursLeft: 24,
  },
];

/* ─────────────────────────────────────────────────────────────
   Featured cards — Frame 2147228015
   (4 unique brands, each a different category + location)
   ───────────────────────────────────────────────────────────── */
export const featuredStores: FeaturedStore[] = [
  {
    id: 'f1',
    name: 'Adaeze Atelier',
    description: 'Handcrafted ready-to-wear, cut and sewn in Lagos.',
    category: 'Fashion & Apparel',
    location: 'Lekki Phase 1, Lagos',
    loves: 3412,
    trustCount: 1208,
    verified: true,
    logoVariant: 'bars',
    coverVariant: 1,
  },
  {
    id: 'f2',
    name: 'Ìwé & Ink',
    description: 'Curated African literature and slow-made stationery.',
    category: 'Books & Stationery',
    location: 'Ikoyi, Lagos',
    loves: 1876,
    trustCount: 942,
    verified: true,
    logoVariant: 'bars',
    coverVariant: 2,
  },
  {
    id: 'f3',
    name: 'Terra Ceramics',
    description: 'Hand-thrown stoneware for the modern Nigerian home.',
    category: 'Home & Living',
    location: 'Victoria Island, Lagos',
    loves: 2103,
    trustCount: 1455,
    verified: true,
    logoVariant: 'cross',
    coverVariant: 3,
  },
  {
    id: 'f4',
    name: 'Kola Kicks',
    description: 'Sneakers, slippers, and street-ready footwear.',
    category: 'Footwear',
    location: 'Surulere, Lagos',
    loves: 5721,
    trustCount: 2890,
    verified: true,
    logoVariant: 'square',
    coverVariant: 4,
  },
];