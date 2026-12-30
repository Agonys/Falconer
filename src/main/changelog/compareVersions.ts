/** `1.2.3` against `1.10.0`: below zero when the first is older. A `-test.n` ending is ignored. */
export function compareVersions(first: string, second: string): number {
  const read = (version: string) => version.split('-')[0].split('.').map(Number);
  const [left, right] = [read(first), read(second)];

  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
}
