/** Turns a stored file of one version into the next; runs before the sanitizer. */
export type Migration = (stored: Record<string, unknown>) => Record<string, unknown>;
