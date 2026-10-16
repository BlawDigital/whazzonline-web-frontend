import type { OfferTypeId } from '../types/marketplace';

export type FlowStep =
  | 'type'
  | 'products'
  | 'config'
  | 'marketing'
  | 'schedule'
  | 'preview'
  | 'product-view';   // ← matches the branch in your flow

export interface FlowState {
  step: FlowStep;
  offerType: OfferTypeId | null;
  productIds: string[];
  config: Record<string, unknown>;
  marketing?: {
    title: string;
    description: string;
    images: string[];
  };
  schedule?: {
    duration: '24 hours' | '48 hours' | '72 hours' | '100 hours';
    startWhen: 'immediately' | 'later';
    date: string;
    time: string;
  };
}