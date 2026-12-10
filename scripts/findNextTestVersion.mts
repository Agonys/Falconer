/**
 * The next test version of `version`, after those already tagged: 0.3.0 with v0.3.0-test.1 and
 * v0.3.0-test.2 published gives 0.3.0-test.3.
 */
export function findNextTestVersion(version: string, tags: string[]): string {
  const prefix = `v${version}-test.`;
  const numbers = tags
    .filter((tag) => tag.startsWith(prefix))
    .map((tag) => Number(tag.slice(prefix.length)))
    .filter((number) => Number.isInteger(number));
  const next = numbers.length ? Math.max(...numbers) + 1 : 1;

  return `${version}-test.${next}`;
}
