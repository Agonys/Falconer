export interface ImbuementMaterial {
  itemId: number;
  name: string;
  /** For the shrine's base hunting time. */
  count: number;
  /** How many the server counts as owned, the depot's too. */
  available: number;
}

export interface ImbuementOffer {
  /** `void-3`: the line and its tier. */
  id: string;
  /** `Powerful Void`. */
  name: string;
  /** `mana-leech`: what an item's `imbuable` names. */
  category: string;
  tier: number;
  description: string;
  /** Gold, protection and tokens are all for the base hunting time. */
  price: number;
  protectionPrice: number;
  successPercent: number;
  goldTokenPrice: number;
  materials: ImbuementMaterial[];
}

/** `imbuement-shrine`: what the shrine offers, and what the character has for it. */
export interface ImbuementShrine {
  removeCost: number;
  goldTokenItemId: number;
  goldTokensAvailable: number;
  /** The base hunting time, and the most a slot holds. */
  durationMs: number;
  maxDurationMs: number;
  offers: ImbuementOffer[];
}

export interface Imbuing {
  shrine: ImbuementShrine | null;
  /** What was carried, by kind, when the shrine last answered. */
  carriedThen: Record<number, number>;
  /** How many answers there were: the window waits for the next one. */
  answers: number;
  /** The last `imbuement-result`, numbered. */
  result: { ok: boolean; message: string; number: number } | null;
}
