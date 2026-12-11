import { inflateSync } from 'fflate';
import { invertCodeTable } from './invertCodeTable';
import type { GameMessage } from './messageTypes';
import type { ProtocolTables } from './ProtocolTables';
import { xorMask } from './xorMask';

const SEED_BYTES = 4;
const LENGTH_BYTES = 4;
const HEADER_BYTES = SEED_BYTES + 1;
const FLAG_COMPRESSED = 1;
const FLAG_BATCH = 2;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

interface UnmaskedFrame {
  flags: number;
  body: Uint8Array;
}

function readUint32(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

function splitBatch(body: Uint8Array): Uint8Array[] | null {
  const frames: Uint8Array[] = [];
  let offset = 0;
  while (offset < body.length) {
    if (offset + LENGTH_BYTES > body.length) return null;

    const length = readUint32(body, offset);
    offset += LENGTH_BYTES;
    if (offset + length > body.length) return null;

    frames.push(body.subarray(offset, offset + length));
    offset += length;
  }

  return frames;
}

/**
 * The game's frame format, for one set of tables: `[seed][flags][JSON [code, fields]]`, masked
 * after the seed, the JSON maybe deflated, and a batch holding whole frames each with its own
 * seed. Messages come out with their type's name, never their code.
 */
export class FrameCodec {
  private readonly incomingTypeByCode: Map<number, string>;
  private readonly outgoingTypeByCode: Map<number, string>;

  constructor(private readonly tables: ProtocolTables) {
    this.incomingTypeByCode = invertCodeTable(tables.incoming);
    this.outgoingTypeByCode = invertCodeTable(tables.outgoing);
  }

  /**
   * Every message in one frame from the server. Frames that don't decode are dropped, as the
   * game client does.
   */
  decodeFrame(data: ArrayBuffer | Uint8Array): GameMessage[] {
    return this.decode(data, this.incomingTypeByCode);
  }

  /** A frame the game client sent, read back: for watching the real client. */
  decodeClientFrame(data: ArrayBuffer | Uint8Array): GameMessage[] {
    return this.decode(data, this.outgoingTypeByCode);
  }

  /** One outgoing message as the game client sends it: never compressed, never batched. */
  encodeMessage({ type, ...fields }: GameMessage): Uint8Array {
    const code = this.tables.outgoing[type];
    if (code === undefined) throw new Error(`Unknown outgoing message type: ${type}`);

    const json = textEncoder.encode(JSON.stringify([code, fields]));
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const frame = new Uint8Array(HEADER_BYTES + json.length);
    new DataView(frame.buffer).setUint32(0, seed, true);
    frame[SEED_BYTES] = 0;
    frame.set(json, HEADER_BYTES);
    xorMask(frame.subarray(SEED_BYTES), seed, this.tables.maskKey);

    return frame;
  }

  private decode(data: ArrayBuffer | Uint8Array, typeByCode: Map<number, string>): GameMessage[] {
    const unmasked = this.unmask(data instanceof Uint8Array ? data : new Uint8Array(data));
    if (!unmasked) return [];

    if ((unmasked.flags & FLAG_BATCH) === 0) {
      const message = this.decodeSingle(unmasked, typeByCode);

      return message ? [message] : [];
    }

    if (unmasked.flags !== FLAG_BATCH) return [];

    return (splitBatch(unmasked.body) ?? [])
      .map((inner) => this.decodeSingle(this.unmask(inner), typeByCode))
      .filter((message) => message !== null);
  }

  private unmask(frame: Uint8Array): UnmaskedFrame | null {
    if (frame.length < HEADER_BYTES) return null;

    const seed = readUint32(frame, 0);
    // A copy: unmasking in place would change the caller's bytes.
    const unmasked = new Uint8Array(frame.subarray(SEED_BYTES));
    xorMask(unmasked, seed, this.tables.maskKey);

    return { flags: unmasked[0], body: unmasked.subarray(1) };
  }

  private decodeSingle(
    unmasked: UnmaskedFrame | null,
    typeByCode: Map<number, string>,
  ): GameMessage | null {
    if (!unmasked || (unmasked.flags & ~FLAG_COMPRESSED) !== 0) return null;

    try {
      const body = unmasked.flags & FLAG_COMPRESSED ? inflateSync(unmasked.body) : unmasked.body;
      const parsed: unknown = JSON.parse(textDecoder.decode(body));
      if (!Array.isArray(parsed) || parsed.length !== 2) return null;

      const [code, fields] = parsed as [unknown, unknown];
      const type = typeof code === 'number' ? typeByCode.get(code) : undefined;
      const isFields = typeof fields === 'object' && fields !== null && !Array.isArray(fields);
      if (!type || !isFields) return null;

      return { ...(fields as Record<string, unknown>), type };
    } catch {
      // Not JSON, or a broken deflate stream: dropped, as the game client does.
      return null;
    }
  }
}
