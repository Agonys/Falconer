import { describeRequirement } from '@renderer/components/itemTooltip/describeRequirement';
import { describeStats, type ElementDamage } from '@renderer/components/itemTooltip/describeStats';
import { describeTierEffects } from '@renderer/components/itemTooltip/describeTierEffects';
import type { ItemRequirement, ItemStats } from '@shared/views/Cyclopedia';

export interface CompactStat {
  /** Empty: the value says it all. */
  label: string;
  value: string;
  tone?: 'gain' | 'loss' | 'tier';
  /** What wearing it takes, not what it gives. */
  isRequirement?: boolean;
  /** Said after the value, in its own colour. */
  element?: ElementDamage;
}

/** The attack with its element damage; without an attack, the damage stands for itself. */
function describeCore(stats: ItemStats): CompactStat[] {
  const { core, element } = describeStats(stats);
  const rows: CompactStat[] = core.map(({ label, value }) => ({ label, value }));
  if (!element) return rows;

  const attack = rows.find(({ label }) => label === 'Attack');
  if (!attack) return [...rows, { label: 'Damage', value: '', element }];
  attack.element = element;

  return rows;
}

/**
 * An item tooltip's numbers as badges, the ones asked first at the front, so a row cut short
 * loses the least. Weight isn't here: the line over it says it.
 */
export function describeCompactStats(
  stats: ItemStats,
  tier: number,
  requirement: ItemRequirement | undefined,
): CompactStat[] {
  const { bonuses } = describeStats(stats);
  // The forge only tiers what has a classification.
  const tierRows =
    stats.slot && stats.classification > 0 ? describeTierEffects(stats.slot, tier) : [];
  const slots = stats.imbuementSlots;

  return [
    ...describeCore(stats),
    ...describeRequirement(requirement, null).map(({ text }) => ({
      label: '',
      value: text,
      isRequirement: true,
    })),
    ...bonuses.map(({ label, value, isLoss }) => ({
      label,
      value,
      tone: isLoss ? ('loss' as const) : ('gain' as const),
    })),
    ...tierRows.map(({ label, value }) => ({ label, value, tone: 'tier' as const })),
    ...(slots > 0 ? [{ label: 'Imbuement slots', value: String(slots) }] : []),
  ];
}
