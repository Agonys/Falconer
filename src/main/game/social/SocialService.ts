import type { SessionState } from '@core/session/SessionState';
import { createSocialMessage } from '@core/social/createSocialMessage';
import type { SocialAction } from '@core/social/SocialAction';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import type { SlotCharacters } from '@main/game/own/SlotCharacters';
import type { SlotSiteAccess } from '@main/game/own/SlotSiteAccess';
import type { SlotViews } from '@main/game/own/SlotViews';
import { sendClick } from '@main/game/own/sendClick';
import type { ReferralsView } from '@shared/views/Referrals';
import type { SocialView } from '@shared/views/Social';
import { askReferrals } from './askReferrals';
import { toPartyCard } from './toPartyCard';

/** The Social screen's view, clicks (each at most one message) and invites. */
export class SocialService {
  static buildView(state: SessionState, previous: SocialView | null): SocialView | null {
    const { friends, ignored, refusal } = state.social;
    const party = toPartyCard(state, previous?.party ?? null);
    const isUnchanged = previous
      ? previous.friends === friends &&
        previous.ignored === ignored &&
        previous.refusal === refusal &&
        previous.party === party
      : !friends && !ignored && !party;

    return isUnchanged ? previous : { friends, ignored, refusal, party };
  }

  constructor(
    private readonly slots: PlayingSlots & SlotViews & SlotCharacters,
    private readonly sites: SlotSiteAccess,
  ) {}

  viewOf(slotId: string): SocialView | null {
    return this.slots.viewOf(slotId, 'social');
  }

  /** The player's click: at most one message. The server answers it. */
  act(slotId: string, action: SocialAction): void {
    const message = createSocialMessage(action);
    if (message) sendClick(this.slots, slotId, message);
  }

  /** The invites of the slot's account, asked of the site: by its page, or without it once closed. */
  async referralsOf(slotId: string): Promise<ReferralsView | null> {
    const characterName = this.slots.characterNameOf(slotId);
    const callApi =
      this.sites.openSite(slotId)?.callApi ?? this.sites.lastSite(slotId)?.callApiWithoutPage;
    if (characterName === null || !callApi) return null;

    return askReferrals(callApi, characterName);
  }
}
