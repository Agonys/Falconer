import { itemIconUrl, spellIconUrl } from '@renderer/library/iconUrls';
import type { ActionCatalog, PickedAction } from '@shared/views/ActionBar';

/** A spell's own picture, a rune's or potion's item; null while its item id isn't known. */
export function getActionIconUrl(
  { kind, id }: Pick<PickedAction, 'kind' | 'id'>,
  catalog: ActionCatalog | null,
): string | null {
  if (kind === 'spell') return spellIconUrl(id);

  const itemId = catalog?.itemIds[id];

  return itemId === undefined ? null : itemIconUrl(itemId);
}
