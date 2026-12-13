/**
 * The server's lines when a character heads back to the city from a hunt (`system-message`
 * templates, in the game's English), and what each means. `{name}` is who it's about; the others
 * are about the character who gets the line.
 */
export const HUNT_RETURN_TEMPLATES: Readonly<Record<string, string>> = {
  'Out of capacity — heading back to the city.': 'capacity',
  '{name} died — heading back to the city.': 'died',
  '{name} is leaving the hunt — heading back to the city.': 'left',
  '{name} left the world — heading back to the city.': 'loggedOut',
  'Gold is nearly out — heading back to the city before the purse is empty.': 'gold',
  'Out of stamina — heading back to the city. It refills while you are not hunting.': 'stamina',
  'The hunt route stops here, heading back to the city.': 'routed',
  'You were removed from the party — heading back to the city.': 'removed',
};

export interface HuntReturnLine {
  reason: string;
  /** Who it's about, when the line names someone; null: the character who got it. */
  name: string | null;
}

/**
 * The reason in a system message, by its template, or by its text for a line that names nobody
 * (sent without one); null when it isn't a return.
 */
export function readHuntReturn(
  text: string,
  template: string | undefined,
  params: Record<string, unknown> | undefined,
): HuntReturnLine | null {
  const key = template ?? text;
  if (!Object.hasOwn(HUNT_RETURN_TEMPLATES, key)) return null;

  const reason = HUNT_RETURN_TEMPLATES[key];

  const name = params?.name;
  return { reason, name: typeof name === 'string' ? name : null };
}
