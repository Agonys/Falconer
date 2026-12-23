import { describePerk } from './describePerk';
import type { GuildLogEntry } from './Guild';

/**
 * The game's sentences for `guild-log`, by kind. Only `bank-item` and `items-rerolled` are in the
 * recordings; the rest is read from the game's own window.
 */
const SENTENCES: Record<string, (entry: GuildLogEntry) => string> = {
  founded: ({ actor }) => `${actor} founded the guild`,
  invited: ({ actor, subject }) => `${actor} invited ${subject}`,
  joined: ({ actor }) => `${actor} joined the guild`,
  left: ({ actor }) => `${actor} left the guild`,
  kicked: ({ actor, subject }) => `${actor} removed ${subject}`,
  promoted: ({ actor, subject }) => `${actor} promoted ${subject}`,
  demoted: ({ actor, subject }) => `${actor} demoted ${subject}`,
  'leadership-transferred': ({ actor, subject }) => `${actor} handed leadership to ${subject}`,
  'rank-renamed': ({ actor, detail }) => `${actor} renamed a rank to ${detail}`,
  'leader-healed': ({ actor, subject }) =>
    subject ? `${actor} inherited leadership from ${subject}` : `${actor} inherited leadership`,
  'leadership-claimed': ({ actor, subject }) =>
    `${actor} took over leadership from the absent ${subject}`,
  'leadership-assigned': ({ actor, subject }) =>
    `${actor} was made leader by the staff, in place of ${subject}`,
  'expedition-completed': ({ detail }) => `Expedition complete: ${detail}`,
  'gold-donated': ({ actor }) => `${actor} donated to the slot fund`,
  'slot-unlocked': () => 'A member slot was unlocked',
  'slot-purchased': ({ actor }) => `${actor} bought a member slot`,
  applied: ({ actor }) => `${actor} applied to join`,
  'application-accepted': ({ actor, subject }) =>
    `${actor} accepted the application from ${subject}`,
  'auto-accepted': ({ actor }) => `${actor} joined through the open door`,
  'application-declined': ({ actor, subject }) =>
    `${actor} declined the application from ${subject}`,
  recruitment: ({ actor, detail }) =>
    `${actor} ${detail === 'open' ? 'opened' : 'closed'} the guild to applications`,
  offering: ({ actor, detail }) => `${actor} brought ${detail} to the altar`,
  'perk-lit': ({ detail }) => `The altar is lit: ${describePerk(detail, null).name}`,
  'perk-rerolled': ({ actor, detail }) =>
    `${actor} rerolled the perk to ${describePerk(detail, null).name}`,
  'items-rerolled': ({ actor, detail }) => `${actor} rerolled a product of altar ${detail}`,
  'bank-gold': ({ actor, detail }) => `${actor} deposited ${detail} gold in the bank`,
  'bank-item': ({ actor, detail }) => `${actor} deposited ${detail} in the bank`,
  'slot-funded': ({ actor, detail }) =>
    `${actor} moved ${detail} gold from the bank to the slot fund`,
  'altar-unlocked': ({ actor, detail }) => `${actor} opened altar ${detail}`,
};

export function describeLogEntry(entry: GuildLogEntry): string {
  const describe = Object.hasOwn(SENTENCES, entry.kind) ? SENTENCES[entry.kind] : undefined;

  return describe?.(entry) ?? `${entry.actor} ${entry.kind} ${entry.subject}`.trim();
}
