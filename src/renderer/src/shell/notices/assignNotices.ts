/** Panes by how near they are to the window's top right: in 2 and 4 panes, the second one. */
export const TOP_RIGHT_FIRST = [1, 0, 3, 2];

/**
 * Whose notices a pane shows: its own character's, and in the minimal pane nearest to the top
 * right those of the minimal characters off screen too, so none is asked something unseen. A
 * regular pane shows none: its game page covers the window there (in-app notifications are drawn
 * in that page instead, `noticePaneFor`).
 */
export function assignNotices(
  slotId: string,
  paneSlotIds: string[],
  minimalSlotIds: string[],
): string[] {
  if (!paneSlotIds.includes(slotId) || !minimalSlotIds.includes(slotId)) return [];

  const nearest = TOP_RIGHT_FIRST.map((pane) => paneSlotIds[pane]).find((shown) =>
    minimalSlotIds.includes(shown),
  );
  if (nearest !== slotId) return [slotId];

  return [slotId, ...minimalSlotIds.filter((other) => !paneSlotIds.includes(other))];
}
