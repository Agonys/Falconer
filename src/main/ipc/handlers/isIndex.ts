export function isIndex(value: unknown): boolean {
  return Number.isInteger(value) && (value as number) >= 0;
}
