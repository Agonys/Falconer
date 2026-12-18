import type { HuntReturn } from '@core/session/SessionState';
import { Logger } from '@main/logging/Logger';
import {
  type NotificationEventId,
  notificationEventFor,
} from '@shared/settings/notificationSettings';

export interface HuntReturnNotification {
  title: string;
  body: string;
  /** The slot of the character who caused it: a click brings it forward. */
  slotId: string;
  /** The cause's event: its sound plays. */
  eventId: NotificationEventId;
}

/** Party members get the line within a moment of each other: wait for them all. */
export const GATHER_MS = 3000;
/**
 * Auto-loot tries once more as the character arrives in the city, 5 s on, and the server says
 * "Out of capacity" again with a new countdown: the same line about the same character this soon
 * is that echo, not a new return (one needs a new trip into a hunt).
 */
export const REPEAT_MS = 15_000;

export const HUNT_RETURN_TITLE = 'Returning to city';

interface Gathered {
  reason: string;
  eventId: NotificationEventId | null;
  /** Who it's about. */
  name: string;
  slotId: string;
}

/** What the body says for each reason, about whom; the title says they head back. */
const SENTENCES: Readonly<Record<string, (name: string) => string>> = {
  capacity: (name) => `${name} is out of capacity`,
  died: (name) => `${name} died`,
  gold: (name) => `${name} is nearly out of gold`,
  stamina: (name) => `${name} is out of stamina`,
  loggedOut: (name) => `${name} left the world`,
  removed: (name) => `${name} was removed from the party`,
  routed: () => 'The hunt route ended',
  youLeft: (name) => `${name} left the hunt`,
  // Who each "leaving the hunt" line names is shuffled between members: it tells nobody.
  left: () => 'The party left the hunt',
};

/**
 * "… heading back to the city" lines from every game view, as one system notification per
 * moment, with only the reason the party heads back. When one character is out of capacity, it
 * gets "Out of capacity" and each of the others "{someone} is leaving the hunt" (names shuffled
 * between them): the leaving lines are dropped when another line says why. Kept in a `Map` by
 * reason and who it's about, so the line four of your characters get about the same death is
 * one entry.
 */
export class HuntReturnNotices {
  private readonly gathered = new Map<string, Gathered>();
  private timer: NodeJS.Timeout | null = null;
  /** When each reason-and-who was first heard: its echoes are dropped. */
  private readonly heardAt = new Map<string, number>();
  private startedAt = new Date();

  constructor(
    private readonly show: (notification: HuntReturnNotification) => void,
    /** Settings → Notifications: whether this event is on. */
    private readonly isOn: (eventId: NotificationEventId) => boolean,
  ) {}

  add(slotId: string, characterName: string, line: HuntReturn): void {
    const name = line.name ?? characterName;
    const key = `${line.reason}:${name}`;
    if (this.isEcho(key)) {
      Logger.info(`hunt return notice: ${key} again, an echo of the last one, skipped`);
      return;
    }

    if (!this.gathered.has(key)) {
      this.heardAt.set(key, Date.now());
      // Every line, even one that notifies nothing: a return for gold still explains the others.
      const eventId = notificationEventFor(line.reason);
      this.gathered.set(key, { reason: line.reason, eventId, name, slotId });
    }

    if (this.timer) return;
    this.startedAt = new Date();
    this.timer = setTimeout(() => this.flush(), GATHER_MS);
  }

  private isEcho(key: string): boolean {
    if (this.gathered.has(key)) return false;

    const heardAt = this.heardAt.get(key);
    return heardAt !== undefined && Date.now() - heardAt < REPEAT_MS;
  }

  private flush(): void {
    this.timer = null;
    const entries = [...this.gathered.values()];
    this.gathered.clear();

    const reasons = entries.filter(({ reason }) => reason !== 'left');
    const causes = reasons.length > 0 ? reasons : entries;
    const shown = causes.filter(({ eventId }) => eventId && this.isOn(eventId));
    Logger.info(`hunt return notice: ${entries.length} gathered, ${shown.length} shown`, {
      causes: causes.map(({ reason, name }) => `${reason}: ${name}`),
    });

    const [first] = shown;
    if (!first?.eventId) return;

    this.show({
      title: HUNT_RETURN_TITLE,
      body: `${sentencesFor(shown).join('\n')}\n${clockTime(this.startedAt)}`,
      slotId: first.slotId,
      eventId: first.eventId,
    });
  }
}

/** One sentence per cause, each said once (four lines of the route ending are one). */
function sentencesFor(causes: Gathered[]): string[] {
  const sentences = causes.map(({ reason, name }) => SENTENCES[reason]?.(name) ?? '');
  return [...new Set(sentences.filter(Boolean))];
}

/** "21:03": the system may say "just now" long after. */
export function clockTime(date: Date): string {
  const pad = (value: number): string => String(value).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
