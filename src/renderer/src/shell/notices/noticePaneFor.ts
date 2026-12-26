import { TOP_RIGHT_FIRST } from './assignNotices';

/**
 * The slot whose pane shows a slot's in-app notification: its own while on screen, else the pane
 * nearest to the window's top right.
 */
export function noticePaneFor(slotId: string, paneSlotIds: string[]): string | undefined {
  if (paneSlotIds.includes(slotId)) return slotId;

  return TOP_RIGHT_FIRST.map((pane) => paneSlotIds[pane]).find((shown) => shown !== undefined);
}
