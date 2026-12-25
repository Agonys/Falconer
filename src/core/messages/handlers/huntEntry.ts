import type { HuntChoice, PartyInvite, TeamHuntMember } from '@core/hunt/HuntEntry';
import { isHuntRefusal } from '@core/hunt/huntRefusals';
import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function readChoice(value: unknown): HuntChoice | null {
  if (!isRecord(value) || !isString(value.huntId) || !isFiniteNumber(value.tier)) return null;

  return { huntId: value.huntId, tier: value.tier };
}

function readTeamMember(value: unknown): TeamHuntMember | null {
  if (!isRecord(value) || !isString(value.name) || !isFiniteNumber(value.level)) return null;

  return {
    name: value.name,
    level: value.level,
    isLeader: value.leader === true,
    hasAccepted: value.accepted === true,
    hasArrived: value.arrived === true,
  };
}

function readInviteMember(value: unknown): PartyInvite['members'][number] | null {
  if (!isRecord(value) || !isString(value.name) || !isFiniteNumber(value.level)) return null;

  return { name: value.name, level: value.level };
}

/** The party's hunt, whole, every time someone accepts or gets to the flame. */
export const huntTeamInvited = defineHandler('hunt-team-invited', (message, state) => {
  const choice = readChoice(message);
  if (!choice || !isString(message.leaderName) || !Array.isArray(message.members)) return false;

  const members = message.members.map(readTeamMember);
  if (!members.every((member) => member !== null)) return false;

  state.huntEntry = {
    ...state.huntEntry,
    team: {
      ...choice,
      leaderName: message.leaderName,
      members,
      canAnswer: message.canAnswer === true,
      isLeader: message.youLead === true,
      isChange: message.changing === true,
    },
    refusal: null,
  };
});

/** The asking is over: cancelled, or everyone is at the flame and the hunt begins. */
export const huntTeamInviteCancelled = defineHandler('hunt-team-invite-cancelled', (_, state) => {
  state.huntEntry = { ...state.huntEntry, team: null };
});

/** The hunt the character walks to; none once it got there, or no longer goes. */
export const huntPending = defineHandler('hunt-pending', (message, state) => {
  const walkingTo = readChoice(message.hunt);
  if (!walkingTo && message.hunt !== null) return false;

  const { refusal } = state.huntEntry;
  state.huntEntry = { ...state.huntEntry, walkingTo, refusal: walkingTo ? null : refusal };
});

/** The countdown out of a hunt: to the city, or to the next hunt after `change-hunt`. */
export const huntLeavePending = defineHandler('hunt-leave-pending', (message, state) => {
  const { remainingMs } = message;
  if (remainingMs !== null && !isFiniteNumber(remainingMs)) return false;

  const leavingAt = remainingMs === null ? null : Date.now() + remainingMs;
  state.huntEntry = { ...state.huntEntry, leavingAt };
});

/** Somewhere else. `hunt-pending` stays: at a login it comes just before the city does. */
export const huntEntered = defineHandler('instance-enter', (_, state) => {
  state.huntEntry = { ...state.huntEntry, leavingAt: null, refusal: null };
});

export const huntRefused = defineHandler('system-message', (message, state) => {
  const { text, template } = message;
  if (!isString(text) || !isHuntRefusal(text, isString(template) ? template : undefined)) return;

  state.huntEntry = { ...state.huntEntry, refusal: text };
});

export const partyInvited = defineHandler('party-invited', (message, state) => {
  const { fromId, fromName } = message;
  if (!isFiniteNumber(fromId) || !isString(fromName) || !Array.isArray(message.members))
    return false;

  const members = message.members.map(readInviteMember).filter((member) => member !== null);
  state.huntEntry = { ...state.huntEntry, partyInvite: { fromId, fromName, members } };
});

/** As `party-invited`, from another world: the game's page calls it a join invitation. */
export const transferOffered = defineHandler('transfer-offer', (message, state) => {
  const { fromName } = message;
  if (!isString(fromName)) return false;

  state.huntEntry = { ...state.huntEntry, transferOffer: { fromName } };
});

/** In the party that asked: the invitation is answered, here or anywhere else. */
export const partyJoined = defineHandler('party-update', (message, state) => {
  const { partyInvite, transferOffer } = state.huntEntry;
  const { members } = message;
  if (!Array.isArray(members)) return false;
  if (!partyInvite && !transferOffer) return;

  const isMember = (key: 'id' | 'name', value: unknown): boolean =>
    members.some((member) => isRecord(member) && member[key] === value);
  if (partyInvite && isMember('id', partyInvite.fromId))
    state.huntEntry = { ...state.huntEntry, partyInvite: null };
  // The offer names its sender only.
  if (transferOffer && isMember('name', transferOffer.fromName))
    state.huntEntry = { ...state.huntEntry, transferOffer: null };
});
