import type { Cyclopedia } from '@shared/views/Cyclopedia';
import type { ItemValues } from '@shared/views/ItemValues';

/**
 * The game's Cyclopedia and prices, the same for every character: whichever socket was told them
 * last (a game page's or our own), kept while the app runs.
 */
export class CyclopediaCatalog {
  private cyclopedia: Cyclopedia | null = null;
  private prices: ItemValues = { npc: {}, auction: {} };
  private listener: (cyclopedia: Cyclopedia) => void = () => {};

  get(): Cyclopedia | null {
    return this.cyclopedia;
  }

  get values(): ItemValues {
    return this.prices;
  }

  keep(cyclopedia: Cyclopedia): void {
    this.cyclopedia = cyclopedia;
    this.listener(cyclopedia);
  }

  /** A list the message left out stays as it was. */
  keepValues({ npc, auction }: ItemValues): void {
    this.prices = {
      npc: Object.keys(npc).length > 0 ? npc : this.prices.npc,
      auction: Object.keys(auction).length > 0 ? auction : this.prices.auction,
    };
  }

  onChange(listener: (cyclopedia: Cyclopedia) => void): void {
    this.listener = listener;
  }
}

export const cyclopediaCatalog = new CyclopediaCatalog();
