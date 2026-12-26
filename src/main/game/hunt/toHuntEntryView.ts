import type { SessionState } from '@core/session/SessionState';
import type { HuntEntryView, HuntPlace } from '@shared/views/HuntEntry';
import { stampHuntNotices } from './stampHuntNotices';

const CITY_SCENARIO = 'main-city';

function toPartyRole({ party, playerId }: SessionState): HuntPlace['partyRole'] {
  if (!party || party.members.length < 2) return 'none';

  return party.leaderId === playerId ? 'leader' : 'member';
}

function isSamePlace(one: HuntPlace, other: HuntPlace): boolean {
  return (
    one.huntId === other.huntId &&
    one.isInCity === other.isInCity &&
    one.partyRole === other.partyRole
  );
}

/** The parts the session replaces whole when they change. */
const ENTRY_KEYS = [
  'partyInvite',
  'transferOffer',
  'team',
  'walkingTo',
  'leavingAt',
  'refusal',
  'costsOffer',
  'kickVote',
] as const;

/** What the window shows of the hunt about to start; `previous` itself while nothing changed. */
export function toHuntEntryView(
  state: SessionState,
  previous: HuntEntryView | null,
): HuntEntryView {
  const { scenarioId, huntNames, huntEntry } = state;
  const place: HuntPlace = {
    huntId: scenarioId && Object.hasOwn(huntNames, scenarioId) ? scenarioId : null,
    isInCity: scenarioId === CITY_SCENARIO,
    partyRole: toPartyRole(state),
  };
  const isSame =
    previous !== null &&
    isSamePlace(previous.place, place) &&
    ENTRY_KEYS.every((key) => previous[key] === huntEntry[key]);

  if (isSame) return previous;

  return { ...huntEntry, place, raisedAt: stampHuntNotices(huntEntry, previous) };
}
