import type { HuntAction, HuntEntryView } from '@shared/views/HuntEntry';
import type { HuntSummary } from '@shared/views/HuntSummary';

export interface HuntActionState {
  action: HuntAction;
  /** Why the click would do nothing; null when it can be made. */
  whyNot: string | null;
}

/** Another hunt than the one the character is in: whether it can go there. */
function findStartBlock(view: HuntEntryView, hunt: HuntSummary, tierIndex: number): string | null {
  const { place, team, walkingTo } = view;
  if (!place.isInCity && !place.huntId)
    return 'Already out on an adventure: leave it before starting another.';
  if (place.partyRole === 'member') return 'Only the party leader can start a hunt.';
  if (hunt.isClosed) return "This hunt is closed for now by the game's operators.";
  if (hunt.tiers.find(({ index }) => index === tierIndex)?.isClosed)
    return "This difficulty is closed for now by the game's operators.";

  return team || walkingTo ? 'A hunt is already starting.' : null;
}

/**
 * What the button of a hunt's details does now, by the game's own rules. Inside this very hunt it
 * leaves, for anyone in the party: the game has no change to another difficulty of the same hunt.
 */
export function readHuntAction(
  view: HuntEntryView,
  hunt: HuntSummary,
  tierIndex: number,
): HuntActionState {
  const { place, leavingAt } = view;
  const leavingBlock = leavingAt === null ? null : 'Already leaving the hunt.';
  if (place.huntId === hunt.id) return { action: 'leave', whyNot: leavingBlock };

  return {
    action: place.huntId ? 'change' : 'start',
    whyNot: findStartBlock(view, hunt, tierIndex) ?? leavingBlock,
  };
}
