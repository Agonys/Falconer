/**
 * Every character's name in the site's `/api/characters` answer, in the site's order: most
 * recently played first, which is also the one its page selects. Empty when the account has none
 * or the answer isn't what's expected.
 */
export function readCharacterNames(body: string): string[] {
  try {
    const { characters } = Object(JSON.parse(body)) as { characters?: unknown };
    if (!Array.isArray(characters)) return [];

    return characters.flatMap((character) => {
      const { name } = Object(character) as { name?: unknown };

      return typeof name === 'string' && name.length > 0 ? [name] : [];
    });
  } catch {
    return [];
  }
}

export interface ListedCharacter {
  id: string | number;
  name: string;
}

/** Every character's id and name in the site's `/api/characters` answer, in the site's order. */
export function readCharacters(body: string): ListedCharacter[] {
  try {
    const { characters } = Object(JSON.parse(body)) as { characters?: unknown };
    if (!Array.isArray(characters)) return [];

    return characters.flatMap((character) => {
      const { id, name } = Object(character) as { id?: unknown; name?: unknown };
      const isId = typeof id === 'string' || typeof id === 'number';

      return isId && typeof name === 'string' && name.length > 0 ? [{ id, name }] : [];
    });
  } catch {
    return [];
  }
}
