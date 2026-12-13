/** Keys whose values let someone into an account or tell who it is. */
const SECRET_KEY = /ticket|token|password|secret|cookie|session|fingerprint|^fp$|email|^code$/i;

/** A secret's length only, so a recording shows where one was without what it was. */
function hideSecret(value: string | number): string {
  return `[redacted, ${String(value).length} chars]`;
}

/** A copy of `value` with every secret-looking string or number replaced, at any depth. */
export function redactSecrets(value: unknown, key = ''): unknown {
  if (key && SECRET_KEY.test(key) && (typeof value === 'string' || typeof value === 'number')) {
    return hideSecret(value);
  }

  if (Array.isArray(value)) return value.map((item) => redactSecrets(item));
  if (value === null || typeof value !== 'object') return value;

  return Object.fromEntries(
    Object.entries(value).map(([innerKey, inner]) => [innerKey, redactSecrets(inner, innerKey)]),
  );
}
