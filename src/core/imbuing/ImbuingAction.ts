import type { ItemTarget } from '@core/inventory/ItemClick';

/** A click in the shrine window. */
export type ImbuingAction =
  | { type: 'open' }
  | {
      type: 'apply';
      target: ItemTarget;
      slot: number;
      imbuementId: string;
      protect: boolean;
      useGoldTokens: boolean;
      /** How many times the base hunting time. */
      durationMultiplier: number;
    }
  | { type: 'clear'; target: ItemTarget; slot: number };
