export function isSlotRequest(request: unknown): request is { slotId: string } {
  return typeof (Object(request) as { slotId?: unknown }).slotId === 'string';
}
