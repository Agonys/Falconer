/**
 * The first character's name in the site's `/api/characters` answer: the list comes most
 * recently played first, which is also the one the site's page selects. Null when the account
 * has none or the answer isn't what's expected.
 */
export function readLastPlayedName(body: string): string | null {
  try {
    const { characters } = Object(JSON.parse(body)) as { characters?: unknown };
    if (!Array.isArray(characters)) return null;

    const { name } = Object(characters[0]) as { name?: unknown };

    return typeof name === 'string' && name.length > 0 ? name : null;
  } catch {
    return null;
  }
}
