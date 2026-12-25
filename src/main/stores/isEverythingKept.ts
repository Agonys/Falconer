/** Whether every value `stored` holds is still in `value`; what `value` adds doesn't count. */
export function isEverythingKept(stored: unknown, value: unknown): boolean {
  if (Array.isArray(stored)) {
    if (!Array.isArray(value) || value.length !== stored.length) return false;

    return stored.every((entry, index) => isEverythingKept(entry, value[index]));
  }
  if (typeof stored !== 'object' || stored === null) return Object.is(stored, value);
  if (typeof value !== 'object' || value === null) return false;

  const fields = value as Record<string, unknown>;

  return Object.entries(stored).every(([key, entry]) => isEverythingKept(entry, fields[key]));
}
