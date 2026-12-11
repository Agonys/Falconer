/**
 * A decoded message. Types are plain strings, since the tables are read at runtime, and fields
 * are unchecked: the server's shape can change with any deploy, so every handler validates what
 * it reads.
 */
export type GameMessage = { type: string } & Record<string, unknown>;

export type MapPosition = { x: number; y: number; z?: number };
