import type { TooltipItem } from './tooltipItem';

export interface Badge {
  text: string;
  kind: 'type' | 'creature' | 'imbuement';
}

const SLOT_LABELS: Record<string, string> = {
  helmet: 'Helmet',
  amulet: 'Amulet',
  armor: 'Armor',
  legs: 'Legs',
  boots: 'Boots',
  ring: 'Ring',
  shield: 'Shield',
  ammo: 'Ammunition',
  backpack: 'Backpack',
};

const SKILL_WEAPONS: Record<string, string> = {
  sword: 'Sword',
  axe: 'Axe',
  club: 'Club',
  fist: 'Fist',
};

const AMMO_WEAPONS: Record<string, string> = { arrow: 'Bow', bolt: 'Crossbow' };

function nameWeapon(attackSkill: string | undefined, ammoType: string | undefined): string {
  if (!attackSkill) return 'Wand or rod';
  if (attackSkill === 'distance') return AMMO_WEAPONS[ammoType ?? ''] ?? 'Distance';

  return SKILL_WEAPONS[attackSkill] ?? 'Weapon';
}

/** What an item is, as the badges under its name say it. */
export function describeBadges({ stats, slot, material }: TooltipItem): Badge[] {
  const badges: Badge[] = [];
  const wornAt = stats?.slot ?? slot;
  if (wornAt === 'weapon' && stats) {
    badges.push({ text: nameWeapon(stats.attackSkill, stats.ammoType), kind: 'type' });
    badges.push({ text: stats.twoHanded ? 'Two-handed' : 'One-handed', kind: 'type' });
  } else if (wornAt && SLOT_LABELS[wornAt]) {
    badges.push({ text: SLOT_LABELS[wornAt], kind: 'type' });
  }
  if (material === 'creature') badges.push({ text: 'Creature product', kind: material });
  if (material === 'imbuement') badges.push({ text: 'Imbuement material', kind: material });

  return badges;
}
