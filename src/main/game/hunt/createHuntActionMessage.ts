import type { GameMessage } from '@core/protocol/messageTypes';
import { readHuntAction } from '@shared/huntEntry/readHuntAction';
import type { HuntAction, HuntEntryView } from '@shared/views/HuntEntry';
import type { HuntSummary } from '@shared/views/HuntSummary';

/**
 * The message of a click on "Start hunt", "Change hunt" or "Leave hunt"; null when the game
 * wouldn't take it, or when the button does something else by now: a click on "Change hunt" that
 * comes just after the character got there must not leave. A leader's start takes the party (the
 * game has none without it); a change always does.
 */
export function createHuntActionMessage(
  view: HuntEntryView,
  hunt: HuntSummary,
  tier: number,
  clicked: HuntAction,
): GameMessage | null {
  const { action, whyNot } = readHuntAction(view, hunt, tier);
  if (whyNot || action !== clicked) return null;

  const choice = { huntId: hunt.id, tier };
  switch (action) {
    case 'leave':
      return { type: 'leave-hunt' };
    case 'change':
      return { type: 'change-hunt', ...choice };
    case 'start':
      return view.place.partyRole === 'leader'
        ? { type: 'start-hunt', ...choice, withTeam: true }
        : { type: 'start-hunt', ...choice };
  }
}
