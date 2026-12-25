import type { ActionCatalog, ActionCondition, ActionRule } from '@shared/views/ActionBar';
import { type ActionKind, getAttributeChoices, getSubjectChoices, isFlag } from './allowedChecks';

/** The spell, rune or potion a rule casts. */
export function getActionId(rule: ActionRule): string {
  return rule.spellId ?? rule.runeId ?? rule.potionId ?? '';
}

/** The game's own name; without its list, from the id (no message names the actions). */
export function getActionName(actionId: string, catalog: ActionCatalog | null): string {
  const listed = catalog?.actions.find(({ id }) => id === actionId);
  if (listed) return listed.name;

  return actionId
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/** One condition in words: `Your HP <= 75%`. */
export function describeCondition(kind: ActionKind, condition: ActionCondition): string {
  const { subject, attribute, operator, value, percent, count } = condition;
  const who = getSubjectChoices(kind).find((choice) => choice.value === subject)?.label ?? subject;
  const what =
    getAttributeChoices(kind, subject).find((choice) => choice.value === attribute)?.label ??
    attribute;
  if (isFlag(condition)) return `${who} ${what}`;

  const allies = count && count > 1 ? ` ×${count}` : '';

  return `${who} ${what} ${operator} ${value}${percent ? '%' : ''}${allies}`;
}

/** A rule in one line. */
export function describeRule(kind: ActionKind, rule: ActionRule): string {
  if (rule.conditions.length === 0) return 'Fires whenever it can';

  return rule.conditions.map((condition) => describeCondition(kind, condition)).join(', ');
}
