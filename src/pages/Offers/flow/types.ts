export type FlowStep = 'type' | 'products' | 'config';

export type OfferType = 'discount' | 'bundle' | 'free-delivery' | 'flash-sale';

export interface FlowState {
  step: FlowStep;
  offerType: OfferType | null;
  productIds: string[];
  config: Record<string, unknown>;   // ← shape varies by offer type
}