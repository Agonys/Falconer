import { readCharacterNames } from './readCharacterNames';

/**
 * The first character's name in the site's `/api/characters` answer: the list comes most
 * recently played first, which is also the one the site's page selects. Null when the account
 * has none or the answer isn't what's expected.
 */
export function readLastPlayedName(body: string): string | null {
  return readCharacterNames(body)[0] ?? null;
}
