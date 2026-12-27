import type { Cyclopedia, ItemRequirement } from '@shared/views/Cyclopedia';
import type { ItemValues } from '@shared/views/ItemValues';

/**
 * The game's Cyclopedia and prices, the same for every character: whichever socket was told them
 * last (a game page's or our own), kept while the app runs.
 */
export class CyclopediaCatalog {
  private cyclopedia: Cyclopedia | null = null;
  private prices: ItemValues = { npc: {}, auction: {} };
  private needs: Record<number, ItemRequirement> = {};
  private listener: (cyclopedia: Cyclopedia) => void = () => {};
  private valuesListener: (values: ItemValues) => void = () => {};

  get(): Cyclopedia | null {
    return this.cyclopedia;
  }

  get values(): ItemValues {
    return this.prices;
  }

  get requirements(): Record<number, ItemRequirement> {
    return this.needs;
  }

  keepRequirements(requirements: Record<number, ItemRequirement>): void {
    if (Object.keys(requirements).length > 0) this.needs = requirements;
  }

  keep(cyclopedia: Cyclopedia): void {
    this.cyclopedia = cyclopedia;
    this.listener(cyclopedia);
  }

  /** A list the message left out stays as it was. */
  keepValues({ npc, auction }: ItemValues): void {
    const prices = {
      npc: Object.keys(npc).length > 0 ? npc : this.prices.npc,
      auction: Object.keys(auction).length > 0 ? auction : this.prices.auction,
    };
    if (prices.npc === this.prices.npc && prices.auction === this.prices.auction) return;

    this.prices = prices;
    this.valuesListener(prices);
  }

  onChange(listener: (cyclopedia: Cyclopedia) => void): void {
    this.listener = listener;
  }

  onValuesChange(listener: (values: ItemValues) => void): void {
    this.valuesListener = listener;
  }
}

export const cyclopediaCatalog = new CyclopediaCatalog();
