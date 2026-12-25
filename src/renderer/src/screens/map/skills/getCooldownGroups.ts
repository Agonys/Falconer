import type { ActionCatalog, ActionRule } from '@shared/views/ActionBar';

/**
 * The cooldown groups an action shares, by the rules of the game's page. No message says them:
 * the ids come from its script. Empty for what can't be told without the lists.
 */
export function getCooldownGroups(rule: ActionRule, catalog: ActionCatalog | null): string[] {
  if (rule.potionId !== undefined) return ['item'];
  if (rule.runeId !== undefined) {
    if (!catalog) return ['item'];

    return ['item', catalog.healingRuneIds.includes(rule.runeId) ? 'heal' : 'attack'];
  }
  const { spellId } = rule;
  if (!spellId || !catalog?.supportSpellIds) return [];
  if (catalog.supportSpellIds.includes(spellId)) return ['support'];

  const isAttack =
    catalog.attackSpellIds.includes(spellId) || catalog.areaSpellIds.includes(spellId);

  return [isAttack ? 'attack' : 'heal'];
}
