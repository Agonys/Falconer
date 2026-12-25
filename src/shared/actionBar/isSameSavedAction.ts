import type { ActionChange } from '@shared/views/ActionBar';

function toText({ action, conditions, isEnabled, excludedMonsters }: ActionChange): string {
  return JSON.stringify([
    action.kind,
    action.id,
    conditions.map(({ subject, attribute, operator, value, percent, count }) => [
      subject,
      attribute,
      operator,
      value,
      percent,
      count ?? 1,
    ]),
    isEnabled,
    [...(excludedMonsters ?? [])].sort(),
  ]);
}

/** The same action with the same rule: saving it again would tell nothing apart. */
export function isSameSavedAction(first: ActionChange, second: ActionChange): boolean {
  return toText(first) === toText(second);
}
