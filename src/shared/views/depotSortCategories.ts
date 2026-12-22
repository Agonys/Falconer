/**
 * The categories `sort-depot` takes, in the game's own order, as its window names them;
 * `iconItemId`: the item the game draws beside each.
 */
export const DEPOT_SORT_CATEGORIES: readonly { key: string; title: string; iconItemId: number }[] =
  [
    { key: 'potion', title: 'Potions', iconItemId: 266 },
    { key: 'weapon', title: 'Weapon', iconItemId: 3264 },
    { key: 'shield', title: 'Shield', iconItemId: 3410 },
    { key: 'helmet', title: 'Helmet', iconItemId: 3351 },
    { key: 'armor', title: 'Armor', iconItemId: 3357 },
    { key: 'legs', title: 'Legs', iconItemId: 3557 },
    { key: 'boots', title: 'Boots', iconItemId: 3552 },
    { key: 'amulet', title: 'Amulet', iconItemId: 3055 },
    { key: 'ring', title: 'Ring', iconItemId: 3091 },
    { key: 'ammo', title: 'Ammo & trinkets', iconItemId: 3447 },
    { key: 'creature', title: 'Creature Products', iconItemId: 5897 },
  ];
