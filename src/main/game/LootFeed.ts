import type { SessionState } from '@core/session/SessionState';
import type { HuntSummary } from '@shared/views/HuntSummary';
import type { LootSetup } from '@shared/views/LootSetup';
import { toLootSetup } from './toLootSetup';

export interface LootFeedEvents {
  /** null: the entry ended. */
  onSetup(setup: LootSetup | null): void;
  onHunts(hunts: HuntSummary[] | null): void;
}

/** What one message source tells of its character's loot choices, when it changes. */
export class LootFeed {
  private seen: unknown[] = [];
  private hunts: HuntSummary[] | null = null;
  private hasSetup = false;

  constructor(private readonly events: LootFeedEvents) {}

  follow(state: SessionState): void {
    if (state.hunts !== this.hunts) {
      this.hunts = state.hunts;
      this.events.onHunts(state.hunts);
    }

    // Every message comes through here: only the parts' identities are compared.
    const parts = [
      state.dispatch,
      state.scenarioId,
      state.hunts,
      state.huntFavorites,
      state.imbuementMaterialIds,
      state.creatureProductIds,
    ];
    if (this.hasSetup && parts.every((part, index) => part === this.seen[index])) return;

    // Built before it counts as seen: one that throws is built again at the next message.
    const setup = toLootSetup(state);
    this.seen = parts;
    this.hasSetup = true;
    this.events.onSetup(setup);
  }

  end(): void {
    if (this.hunts) this.events.onHunts(null);
    if (this.hasSetup) this.events.onSetup(null);
    this.hunts = null;
    this.hasSetup = false;
    this.seen = [];
  }
}
