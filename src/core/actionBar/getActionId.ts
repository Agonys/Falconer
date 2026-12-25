import type { ActionRule } from '@core/actionBar/ActionBar';

/** The spell, rune or potion a rule casts. */
export function getActionId(rule: ActionRule): string {
  return rule.spellId ?? rule.runeId ?? rule.potionId ?? '';
}
