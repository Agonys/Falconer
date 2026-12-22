import type { HuntSummary } from '@shared/views/HuntSummary';
import type { LootSetup } from '@shared/views/LootSetup';

export type LootSource = 'own' | 'page';

export interface LootSetupsEvents {
  onSetup(slotId: string, setup: LootSetup | null): void;
  onHunts(slotId: string, hunts: HuntSummary[] | null): void;
}

interface Told {
  setup: LootSetup | null;
  hunts: HuntSummary[] | null;
}

/**
 * Each slot's loot choices and hunt catalog from its two sources, the game page's socket and our
 * own. Ours wins while it says anything: it has just taken the character over from the page.
 */
export class LootSetups {
  private readonly slots = new Map<string, Record<LootSource, Told>>();

  constructor(private readonly events: LootSetupsEvents) {}

  viewOf(slotId: string): Told {
    const { own, page } = this.toldOf(slotId);

    return { setup: own.setup ?? page.setup, hunts: own.hunts ?? page.hunts };
  }

  setSetup(slotId: string, source: LootSource, setup: LootSetup | null): void {
    const before = this.viewOf(slotId).setup;
    this.toldOf(slotId)[source].setup = setup;
    const after = this.viewOf(slotId).setup;
    if (after !== before) this.events.onSetup(slotId, after);
  }

  setHunts(slotId: string, source: LootSource, hunts: HuntSummary[] | null): void {
    const before = this.viewOf(slotId).hunts;
    this.toldOf(slotId)[source].hunts = hunts;
    const after = this.viewOf(slotId).hunts;
    if (after !== before) this.events.onHunts(slotId, after);
  }

  private toldOf(slotId: string): Record<LootSource, Told> {
    let slot = this.slots.get(slotId);
    if (!slot) {
      slot = { own: { setup: null, hunts: null }, page: { setup: null, hunts: null } };
      this.slots.set(slotId, slot);
    }

    return slot;
  }
}
