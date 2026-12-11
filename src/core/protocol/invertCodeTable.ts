/** `{type: code}` → `code → type`. Throws when two types share a code. */
export function invertCodeTable(table: Readonly<Record<string, number>>): Map<number, string> {
  const typeByCode = new Map<number, string>();
  for (const [type, code] of Object.entries(table)) {
    const existing = typeByCode.get(code);
    if (existing !== undefined) {
      throw new Error(`Wire code ${code} assigned twice: ${existing} and ${type}`);
    }

    typeByCode.set(code, type);
  }

  return typeByCode;
}
