import Crosshair from '@lucide/svelte/icons/crosshair';
import Droplets from '@lucide/svelte/icons/droplets';
import FlaskConical from '@lucide/svelte/icons/flask-conical';
import Hexagon from '@lucide/svelte/icons/hexagon';
import Sparkles from '@lucide/svelte/icons/sparkles';
import Sword from '@lucide/svelte/icons/sword';
import { itemIconUrl, spellIconUrl } from '@renderer/library/iconUrls';
import { itemNames } from '@renderer/library/itemNames.svelte';
import type { Component } from 'svelte';

/** How a source shows in a card's list. */
export interface SourceLabel {
  label: string;
  /** What kind it is, muted after the label. */
  detail: string | null;
  /** The game's picture for it, when it has one. */
  imageUrl: string | null;
  /** Ours, while the picture loads or when there's none. */
  icon: Component;
}

/** `strong-ethereal-spear` → `Strong Ethereal Spear`; `great mana potion` → `Great Mana Potion`. */
function titleCase(name: string): string {
  return name
    .split(/[- ]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/** What the card knows of the character's attacks. */
export interface AttackContext {
  /** The weapons that hit in the hunt, by item id. */
  weaponNames: Record<number, string>;
  /** The ammo the shots may be (`ammo-rules`). */
  ammoItemIds: number[];
}

const NO_ATTACKS: AttackContext = { weaponNames: {}, ammoItemIds: [] };

/** `diamond arrow` → `diamondarrow`: an item's name as the game names its projectile. */
function asProjectile(name: string): string {
  return name.toLowerCase().replace(/[^a-z]/g, '');
}

/** The ammo item a shot was, by its projectile's name; null while names load or with none. */
function findAmmo(projectile: string, ammoItemIds: number[]): { id: number; name: string } | null {
  for (const id of ammoItemIds) {
    const name = itemNames.get(id);
    if (name && asProjectile(name) === projectile) return { id, name };
  }

  return null;
}

/** An auto attack under its weapon's name and picture; with none, under its kind. */
function underWeapon(
  kind: string,
  weaponId: number | null,
  { weaponNames }: AttackContext,
  fallback: Component,
): SourceLabel {
  const name = weaponId === null ? undefined : weaponNames[weaponId];
  if (weaponId === null || !name)
    return { label: kind, detail: null, imageUrl: null, icon: fallback };

  return {
    label: titleCase(name),
    detail: kind.toLowerCase(),
    imageUrl: itemIconUrl(weaponId),
    icon: fallback,
  };
}

/**
 * A shot of the player's. A bow's or crossbow's are its ammo's: a row per ammo, never the
 * weapon. A rod's or wand's main shots are the weapon's (`foldStrayShots`). Any other is a
 * spell's whose words came in another batch, mostly: by its projectile's name.
 */
function describeShot(
  projectile: string,
  weaponId: number | null,
  context: AttackContext,
): SourceLabel {
  const ammo = findAmmo(projectile, context.ammoItemIds);
  if (ammo) {
    return {
      label: titleCase(ammo.name),
      detail: 'auto attack',
      imageUrl: itemIconUrl(ammo.id),
      icon: Crosshair,
    };
  }

  if (weaponId !== null) return underWeapon('Auto attack', weaponId, context, Crosshair);

  return { label: titleCase(projectile), detail: 'projectile', imageUrl: null, icon: Crosshair };
}

/**
 * A rod or wand shoots one kind: of each weapon's `attack:<projectile>@<itemId>` sources, the one
 * that did the most stays the weapon's. The others came without their spell's words: they lose
 * the weapon, so each projectile is one row whatever was held.
 */
export function foldStrayShots(damageBySource: Record<string, number>): Record<string, number> {
  const mainShots: Record<string, string> = {};
  for (const [source, value] of Object.entries(damageBySource)) {
    const [attack, weaponId] = source.split('@');
    if (!attack.startsWith('attack:') || !weaponId) continue;

    const main = mainShots[weaponId];
    if (!main || value > damageBySource[main]) mainShots[weaponId] = source;
  }

  const folded: Record<string, number> = {};
  for (const [source, value] of Object.entries(damageBySource)) {
    const [attack, weaponId] = source.split('@');
    const isStray = attack.startsWith('attack:') && weaponId && mainShots[weaponId] !== source;
    const key = isStray ? attack : source;
    folded[key] = (folded[key] ?? 0) + value;
  }

  return folded;
}

/**
 * A source of the hunt tally (`spell:…`, `rune:…`, `potion:…`, `attack:…`, `melee…`, `other`);
 * `attacks`, what the card knows of the character's weapons and ammo, for auto attacks.
 */
export function describeSource(source: string, attacks: AttackContext = NO_ATTACKS): SourceLabel {
  const [base, weapon] = source.split('@');
  const [kind, ...rest] = base.split(':');
  const name = rest.join(':');
  const weaponId = weapon ? Number(weapon) : null;

  switch (kind) {
    case 'spell':
      return { label: titleCase(name), detail: null, imageUrl: spellIconUrl(name), icon: Sparkles };
    case 'rune':
    case 'potion': {
      const itemId = Number(name);
      const itemName = itemNames.get(itemId);

      return {
        label: itemName ? titleCase(itemName) : kind === 'rune' ? 'Rune' : 'Potion',
        detail: itemName ? null : `item ${itemId}`,
        imageUrl: itemIconUrl(itemId),
        icon: kind === 'rune' ? Hexagon : FlaskConical,
      };
    }
    case 'attack':
      return describeShot(name, weaponId, attacks);
    case 'melee':
      return underWeapon('Melee', weaponId, attacks, Sword);
    default:
      return { label: 'Regeneration and leech', detail: null, imageUrl: null, icon: Droplets };
  }
}
