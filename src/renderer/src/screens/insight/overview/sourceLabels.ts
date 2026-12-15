import Crosshair from '@lucide/svelte/icons/crosshair';
import Droplets from '@lucide/svelte/icons/droplets';
import FlaskConical from '@lucide/svelte/icons/flask-conical';
import Hexagon from '@lucide/svelte/icons/hexagon';
import Sparkles from '@lucide/svelte/icons/sparkles';
import Sword from '@lucide/svelte/icons/sword';
import { itemIconUrl, spellIconUrl } from '@renderer/library/iconUrls';
import { itemNames } from '@renderer/library/itemNames.svelte';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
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
  weapon: InGameCharacter['weapon'];
  /** The ammo the shots may be (`ammo-rules`). */
  ammoItemIds: number[];
  /** For a rod or wand: the shots that are its own (`findMainAttack`). */
  mainAttack: string | null;
}

const NO_ATTACKS: AttackContext = { weapon: null, ammoItemIds: [], mainAttack: null };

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

/** The weapon in hand: the one held now, so a weapon swapped mid-hunt takes earlier hits too. */
function underWeapon(
  kind: string,
  weapon: InGameCharacter['weapon'],
  fallback: Component,
): SourceLabel {
  if (!weapon) return { label: kind, detail: null, imageUrl: null, icon: fallback };

  return {
    label: titleCase(weapon.name),
    detail: kind.toLowerCase(),
    imageUrl: itemIconUrl(weapon.itemId),
    icon: fallback,
  };
}

/**
 * A shot of the player's. A bow's or crossbow's are its ammo's: a row per ammo, never the
 * weapon. A rod's or wand's are the weapon's, the shots that did the most. Any other is a
 * spell's whose words came in another batch, mostly: by its projectile's name.
 */
function describeShot(projectile: string, source: string, context: AttackContext): SourceLabel {
  const { weapon, ammoItemIds, mainAttack } = context;
  const ammo = findAmmo(projectile, ammoItemIds);
  if (ammo) {
    return {
      label: titleCase(ammo.name),
      detail: 'auto attack',
      imageUrl: itemIconUrl(ammo.id),
      icon: Crosshair,
    };
  }

  if (!weapon?.usesAmmo && source === mainAttack) {
    return underWeapon('Auto attack', weapon, Crosshair);
  }

  return { label: titleCase(projectile), detail: 'projectile', imageUrl: null, icon: Crosshair };
}

/**
 * The weapon's shots: of the `attack:<projectile>` sources, the one that did the most. A rod
 * or wand shoots one kind; the others came without their spell's words.
 */
export function findMainAttack(damageBySource: Record<string, number>): string | null {
  let main: string | null = null;
  for (const [source, value] of Object.entries(damageBySource)) {
    if (source.startsWith('attack:') && (main === null || value > damageBySource[main]))
      main = source;
  }

  return main;
}

/**
 * A source of the hunt tally (`spell:…`, `rune:…`, `potion:…`, `attack:…`, `melee`, `other`);
 * `attacks`, what the card knows of the character's weapon and ammo, for auto attacks.
 */
export function describeSource(source: string, attacks: AttackContext = NO_ATTACKS): SourceLabel {
  const [kind, ...rest] = source.split(':');
  const name = rest.join(':');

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
      return describeShot(name, source, attacks);
    case 'melee':
      return underWeapon('Melee', attacks.weapon, Sword);
    default:
      return { label: 'Regeneration and leech', detail: null, imageUrl: null, icon: Droplets };
  }
}
