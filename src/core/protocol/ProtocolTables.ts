/**
 * What the game's own client has built in and Falconer never has: read from the live site on
 * every entry (docs/protocol-at-runtime.md).
 */
export interface ProtocolTables {
  /** Sent in `authenticate`. */
  clientVersion: string;
  /** Keys the mask of every frame (`xorMask`). */
  maskKey: number;
  /** Server message type → its code on the wire. */
  incoming: Readonly<Record<string, number>>;
  /** Client message type → its code on the wire. */
  outgoing: Readonly<Record<string, number>>;
}
