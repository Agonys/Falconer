/** Every entry read; null when it isn't a list or one entry isn't as expected. */
export function readList<Entry>(
  value: unknown,
  readEntry: (entry: unknown) => Entry | null,
): Entry[] | null {
  if (!Array.isArray(value)) return null;

  const entries = value.map(readEntry);

  return entries.every((entry) => entry !== null) ? (entries as Entry[]) : null;
}
