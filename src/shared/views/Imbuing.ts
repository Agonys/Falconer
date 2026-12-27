// The window's copy of the core's shrine: core and shared import nothing from each other.

import type { ItemTarget } from './ItemClick';

export interface ImbuementMaterial {
  itemId: number;
  name: string;
  count: number;
  available: number;
}

export interface ImbuementOffer {
  id: string;
  name: string;
  category: string;
  tier: number;
  description: string;
  price: number;
  protectionPrice: number;
  successPercent: number;
  goldTokenPrice: number;
  materials: ImbuementMaterial[];
}

export interface ImbuementShrine {
  removeCost: number;
  goldTokenItemId: number;
  goldTokensAvailable: number;
  durationMs: number;
  maxDurationMs: number;
  offers: ImbuementOffer[];
}

export interface ImbuingView {
  shrine: ImbuementShrine | null;
  /** What was carried, by kind, when the shrine last answered. */
  carriedThen: Record<number, number>;
  answers: number;
  result: { ok: boolean; message: string; number: number } | null;
}

export type ImbuingAction =
  | { type: 'open' }
  | {
      type: 'apply';
      target: ItemTarget;
      slot: number;
      imbuementId: string;
      protect: boolean;
      useGoldTokens: boolean;
      durationMultiplier: number;
    }
  | { type: 'clear'; target: ItemTarget; slot: number };
