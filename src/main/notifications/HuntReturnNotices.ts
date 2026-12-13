import type { HuntReturn } from '@core/session/SessionState';
import { Logger } from '@main/logging/Logger';
import {
  type NotificationEventId,
  notificationEventFor,
} from '@shared/settings/notificationSettings';

export interface HuntReturnNotification {
  title: string;
  body: string;
  /** The first character's slot: a click brings it forward. */
  slotId: string;
  /** The first line's event: its sound plays. */
  eventId: NotificationEventId;
}

/** Party members get the line within a moment of each other: wait for them all. */
export const GATHER_MS = 3000;

interface Gathered {
  reason: string;
  eventId: NotificationEventId;
  /** Who it's about. */
  name: string;
  /** The line to show, with who it's about. */
  text: string;
  huntName: string | null;
  slotId: string;
}

/**
 * "… heading back to the city" lines from every game view, as one system notification per
 * moment. Kept in a `Map` by reason and who it's about, so the line four of your characters get
 * about the same death is one entry. Someone "leaving the hunt" is dropped when another line
 * says why they leave (out of capacity, died…).
 */
export class HuntReturnNotices {
  private readonly gathered = new Map<string, Gathered>();
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly show: (notification: HuntReturnNotification) => void,
    /** Settings → Notifications: whether this event is on. */
    private readonly isOn: (eventId: NotificationEventId) => boolean,
  ) {}

  add(slotId: string, characterName: string, line: HuntReturn, huntName: string | null): void {
    const about = `${line.reason} (${line.text}), got by ${characterName} in slot ${slotId}`;
    const eventId = notificationEventFor(line.reason);
    if (!eventId) {
      Logger.debug(`hunt return notice: skipped, no notification for it: ${about}`);
      return;
    }
    if (!this.isOn(eventId)) {
      Logger.debug(`hunt return notice: skipped, turned off in Settings: ${about}`);
      return;
    }

    const name = line.name ?? characterName;
    const key = `${line.reason}:${name}`;
    if (!this.gathered.has(key)) {
      this.gathered.set(key, {
        reason: line.reason,
        eventId,
        name,
        text: line.name ? line.text : `${characterName}: ${line.text}`,
        huntName,
        slotId,
      });
    }

    this.timer ??= setTimeout(() => this.flush(), GATHER_MS);
  }

  private flush(): void {
    this.timer = null;
    const entries = [...this.gathered.values()];
    this.gathered.clear();

    const explained = new Set(entries.filter((e) => e.reason !== 'left').map((e) => e.name));
    const shown = entries.filter(({ reason, name }) => reason !== 'left' || !explained.has(name));
    Logger.info(`hunt return notice: ${entries.length} gathered, ${shown.length} shown`);

    const [first] = shown;
    if (!first) return;

    this.show({
      title: 'Heading back to the city',
      body: shown
        .map(({ text, huntName }) => (huntName ? `${text} · ${huntName}` : text))
        .join('\n'),
      slotId: first.slotId,
      eventId: first.eventId,
    });
  }
}
