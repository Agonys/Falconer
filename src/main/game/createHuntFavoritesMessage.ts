/**
 * The click on a hunt's star, as the game's own: the whole new list in one `set-hunt-favorites`.
 * null when the hunt already is as asked, or while the game hasn't said the list: a list built
 * without it would replace the character's favourites.
 */
export function createHuntFavoritesMessage(
  favorites: string[] | null,
  huntId: string,
  isFavorite: boolean,
): { type: 'set-hunt-favorites'; huntIds: string[] } | null {
  if (!favorites || favorites.includes(huntId) === isFavorite) return null;

  const huntIds = isFavorite ? [...favorites, huntId] : favorites.filter((id) => id !== huntId);

  return { type: 'set-hunt-favorites', huntIds };
}
