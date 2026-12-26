/**
 * The app's own notifications: a card at the top right of a character's pane, without sound,
 * never outside the window. System notifications are `settings/notificationSettings.ts`.
 */
export const IN_APP_NOTIFICATION_KINDS = [
  {
    id: 'levelUp',
    title: 'Level up',
    description: 'A character advanced to a new level.',
  },
  {
    id: 'skillUp',
    title: 'Skill up',
    description: 'A character gained a skill level.',
  },
] as const;

export type InAppNotificationKind = (typeof IN_APP_NOTIFICATION_KINDS)[number]['id'];

export interface InAppNotification {
  /** Counted up in main: tells the cards apart. */
  id: number;
  /** Whose pane it shows in. */
  slotId: string;
  kind: InAppNotificationKind;
  characterName: string;
  /** One line: "Advanced to level 413." */
  text: string;
  /** In ms since 1970. */
  raisedAt: number;
}

/** A card as a game page draws it: everything already worded. */
export interface PageNotice {
  id: number;
  title: string;
  characterName: string;
  /** HH:MM. */
  time: string;
  text: string;
}

/** How long a card stays. */
export const IN_APP_NOTICE_MS = 6000;
/** Cards one pane shows at once, the newest. */
export const MAX_IN_APP_NOTICES = 3;

export function inAppNotificationTitle(kind: InAppNotificationKind): string {
  return IN_APP_NOTIFICATION_KINDS.find(({ id }) => id === kind)?.title ?? kind;
}

export function isPageNotice(value: unknown): value is PageNotice {
  const { id, title, characterName, time, text } = Object(value) as Record<string, unknown>;

  return (
    Number.isInteger(id) &&
    [title, characterName, time, text].every((part) => typeof part === 'string')
  );
}
