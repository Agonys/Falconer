/** A list came with entries and not one could be read: their shape changed, not one odd entry. */
export function isNoneRead(sent: unknown[], read: unknown[]): boolean {
  return sent.length > 0 && read.length === 0;
}
