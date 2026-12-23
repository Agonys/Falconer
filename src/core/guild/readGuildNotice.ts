import { isSocialRefusal } from '@core/social/isSocialRefusal';

/**
 * The server's lines (`system-message` templates) that answer a guild click. Read from the
 * game's own translations: of these, only the two deposits are in the recordings.
 */
const CONFIRMATIONS: ReadonlySet<string> = new Set([
  'You invited {name} to your guild.',
  '{name} was removed from the guild.',
  'You handed leadership of the guild to {name}.',
  'You lead the guild now. {name} stays as a vice-leader.',
  'You have left the {name} guild.',
  'You have left the {name} guild. {leader} is its new leader.',
  'The {name} guild has been disbanded.',
  'You deposited {gold} gold in the guild bank.',
  'You deposited {amount} {item} in the guild bank.',
  '{gold} gold moved from the guild bank to the slot fund.',
  'The altar asks for another product now. {gold} gold left the guild bank.',
  'The altar offers {perk} now. {gold} gold left the guild bank.',
  'The offering was made from the guild bank.',
]);

const REFUSALS: ReadonlySet<string> = new Set([
  'You are not in a guild.',
  'Only the guild leader can disband the guild.',
  'The guild hall is unavailable right now.',
  'The guild could not be disbanded.',
  'Guilds are unavailable right now.',
  'Your guild has no leader to replace.',
  'You already lead this guild.',
  "Only the guild's highest rank below the leader can claim leadership.",
  'Leadership can be claimed once the leader has been away for {days} days.',
  'Only the leader and vice-leaders can invite.',
  'Only the leader and vice-leaders can kick.',
  'Your guild has no free member slots.',
  'That character is already in a guild.',
  'That character is not in your guild.',
  'Transfer leadership before leaving your guild.',
  'You can only kick lower-ranked members.',
  'Only the guild leader can change ranks.',
  'You cannot change your own rank.',
  'Only the guild leader can rename ranks.',
  'That rank title cannot be used.',
  'Guild chat is unavailable right now.',
  'Only the leader may reroll the altar.',
  'Only the leader may reroll the perk.',
  'The altar could not be rerolled.',
  'The perk could not be rerolled.',
  'The altar changed under you. Look again.',
  'The perk changed under you. Look again.',
  "The altar's day has turned. Look again.",
  'The altar already received offerings today.',
  "Today's perk is already lit.",
  "This altar's perk is still lit.",
  'The altar has nothing else to ask for.',
  'The guild bank holds no gold.',
  'The guild bank does not hold enough of every product.',
  "The guild bank cannot pay the perk's price.",
  'The guild bank cannot pay for that offering.',
  'The guild bank cannot pay that.',
  'Only the leader may spend the guild bank.',
  'The guild bank takes creature products only.',
  'You do not have {amount} {item} to deposit.',
  'The deposit could not be made.',
  "The guild hall couldn't be reached. Nothing was moved, try again.",
  "The guild hall couldn't be reached. Nothing was charged, try again.",
  'The slot fund could not be paid.',
  'The slot fund is already full.',
  'That is more than the slot fund still needs.',
  'You do not have enough gold: {amount} gold needed.',
  'You do not have enough gold — {amount} gold needed.',
  'That altar is still locked.',
  'Every altar is already open.',
  'The altar could not be opened.',
  'The guild is at its member maximum.',
]);

/** Whether a system line answers a guild click, and how; null: it is about something else. */
export function readGuildNotice(
  text: string,
  template: string | undefined,
): { isRefusal: boolean } | null {
  if (CONFIRMATIONS.has(template ?? text)) return { isRefusal: false };

  // A name invited to the guild or the party is refused as on the Social screen.
  const isRefusal = REFUSALS.has(template ?? text) || isSocialRefusal(text, template);

  return isRefusal ? { isRefusal } : null;
}
