import type { DailyBossEntry } from '@shared/views/DailyBosses';

/** The game's words for a `daily-boss-refused` reason; `{name}` is the player it names. */
const MESSAGES: Record<string, string> = {
  level: 'You cannot pass that door yet.',
  kills: 'You cannot pass that door yet.',
  bosses: 'You cannot pass that door yet.',
  key: 'You do not hold the key to his room.',
  cooldown: 'You have already faced him today.',
  closed: 'This door is closed right now.',
  stamina: 'Not enough stamina — every boss on the route spends its share, like a hunt.',
  busy: 'Finish what you are doing first.',
  seated: 'You are already in a room — leave it before joining another.',
  away: 'Come back to the city first — a room is joined from there.',
  mission: 'Finish the previous mission first.',
  dead: 'Not while you are dead.',
  'room-gone': 'That room is gone.',
  'room-full': 'That room is full.',
  'room-started': 'That room has already left.',
  'invite-only': 'That room is private. Ask the host for an invite.',
  'wrong-password': 'Wrong password.',
  'password-wait': 'Too many wrong passwords. Wait a minute and try again.',
  vocation: 'The host is not taking your vocation at that table.',
  'level-spread': 'Your level shares no experience with that room.',
  kicked: 'The host removed you from that room.',
  'not-host': 'Only the host can do that.',
  'world-full': 'The world you would fight on has no room right now. Try again in a moment.',
  'too-fast': 'Wait a moment before trying that again.',
  'too-few': 'Nobody fights this one alone. Wait for at least one more.',
  'no-battlefield': 'No battlefield is free for this room right now. Try again in a moment.',
  'in-battle': 'Your room is still fighting. Use Return to my battle to go back to it.',
  'save-near': 'The server save is near. Bosses and missions open again after it.',
  'vocation-seated': 'Your vocation is already seated, and the host allows one of each.',
};

/** The same, when the refusal is about another player of the room. */
const NAMED_MESSAGES: Record<string, string> = {
  level: '{name} cannot pass a door on the route yet.',
  kills: '{name} cannot pass a door on the route yet.',
  bosses: '{name} cannot pass a door on the route yet.',
  key: '{name} does not hold the key to his room.',
  cooldown: '{name} has already faced him today.',
  stamina: '{name} does not have the stamina for it.',
  'not-ready': 'Waiting for {name}.',
  'no-such-player': '{name} is not online right now.',
};

export function describeRoomRefusal({
  reason,
  name,
}: NonNullable<DailyBossEntry['refusal']>): string {
  const named = name === null ? undefined : NAMED_MESSAGES[reason]?.replace('{name}', name);

  return named ?? MESSAGES[reason] ?? 'The lobby refused that.';
}
