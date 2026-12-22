/** As the game's own input: the digits typed, whatever is between them; null without any. */
export function readOwnValue(text: string): number | null {
  const digits = text.replace(/\D/g, '');

  return digits === '' ? null : Number.parseInt(digits, 10);
}
