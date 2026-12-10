function formatError({ name, message, stack, cause }: Error): string {
  const text = stack ?? `${name}: ${message}`;

  return cause === undefined ? text : `${text}\nCaused by: ${formatDetail(cause)}`;
}

function formatObject(value: object): string {
  try {
    return JSON.stringify(value, (_key, child: unknown) =>
      child instanceof Error ? formatError(child) : child,
    );
  } catch {
    // A circular object, for example.
    return String(value);
  }
}

function formatDetail(detail: unknown): string {
  if (detail instanceof Error) return formatError(detail);
  if (typeof detail === 'object' && detail !== null) return formatObject(detail);

  return String(detail);
}

/**
 * Everything passed to a log call as one line of text: errors with their stack and cause,
 * objects as JSON. The window logs through the console, where an object would arrive as
 * `[object Object]`, so it formats first too.
 */
export function formatLogDetails(details: unknown[]): string {
  return details.map(formatDetail).join(' ');
}
