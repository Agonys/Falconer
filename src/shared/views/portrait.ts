const PNG_PREFIX = 'data:image/png;base64,';
/** The game's portrait is 88×88, about 2–3 kB: anything far past it is not one. */
export const MAX_PORTRAIT_LENGTH = 100_000;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

/**
 * A character's portrait as the game draws it in its header, a PNG data URL. It comes from web
 * content, so main lets only a plain PNG of a sensible size through.
 */
export function isPortrait(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length <= MAX_PORTRAIT_LENGTH &&
    value.startsWith(PNG_PREFIX) &&
    BASE64.test(value.slice(PNG_PREFIX.length))
  );
}
