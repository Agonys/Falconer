import type { SiteAccount } from '@shared/views/GameViewAccount';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';

export interface SlotSummaryEvents {
  onAccount(slotId: string, account: SiteAccount | null): void;
  onCharacter(slotId: string, character: InGameCharacter | null): void;
  onPortrait(slotId: string, portrait: string): void;
}

interface Portrait {
  image: string;
  /** Whose it is; null when it came before anyone was said to be in the game. */
  characterName: string | null;
}

/**
 * Each slot's account, character and portrait, as the window is told them. They are only sent on a
 * change, so they're kept for a window that loads again (`replay`).
 */
export class SlotSummaries {
  private readonly accounts = new Map<string, SiteAccount | null>();
  // The character from the slot's page's socket and from our own (minimal mode).
  // Ours wins while it's in the game: it has just taken the character over from the page.
  private readonly pageCharacters = new Map<string, InGameCharacter | null>();
  private readonly ownCharacters = new Map<string, InGameCharacter | null>();
  private readonly portraits = new Map<string, Portrait>();

  constructor(private readonly events: SlotSummaryEvents) {}

  setAccount(slotId: string, account: SiteAccount | null): void {
    this.accounts.set(slotId, account);
    this.events.onAccount(slotId, account);
  }

  setPageCharacter(slotId: string, character: InGameCharacter | null): void {
    this.pageCharacters.set(slotId, character);
    this.tellCharacter(slotId);
  }

  setOwnCharacter(slotId: string, character: InGameCharacter | null): void {
    this.ownCharacters.set(slotId, character);
    this.tellCharacter(slotId);
  }

  setPortrait(slotId: string, image: string): void {
    const characterName = this.characterOf(slotId)?.name ?? null;
    this.portraits.set(slotId, { image, characterName });
    this.events.onPortrait(slotId, image);
  }

  /** Everything again: each slot's account, then its character, then the portrait on it. */
  replay(): void {
    for (const [slotId, account] of this.accounts) this.events.onAccount(slotId, account);

    const slotIds = new Set([...this.pageCharacters.keys(), ...this.ownCharacters.keys()]);
    for (const slotId of slotIds) this.tellCharacter(slotId);

    for (const [slotId, { image }] of this.portraits) this.events.onPortrait(slotId, image);
  }

  private characterOf(slotId: string): InGameCharacter | null {
    return this.ownCharacters.get(slotId) ?? this.pageCharacters.get(slotId) ?? null;
  }

  /** Someone else in the slot takes the portrait away, as in the window. */
  private tellCharacter(slotId: string): void {
    const character = this.characterOf(slotId);
    const portrait = this.portraits.get(slotId);
    if (character && portrait) {
      portrait.characterName ??= character.name;
      if (portrait.characterName !== character.name) this.portraits.delete(slotId);
    }
    this.events.onCharacter(slotId, character);
  }
}
