import { FrameCodec } from '@core/protocol/FrameCodec';
import { xorMask } from '@core/protocol/xorMask';
import { describe, expect, it } from 'vitest';
import { createBatchFrame, createServerFrame, TEST_TABLES } from './createServerFrame';

const codec = new FrameCodec(TEST_TABLES);

describe('FrameCodec', () => {
  it('decodes one message', () => {
    const frame = createServerFrame('players-online', { count: 16949 });

    expect(codec.decodeFrame(frame)).toEqual([{ type: 'players-online', count: 16949 }]);
  });

  it('decodes a compressed message', () => {
    const frame = createServerFrame(
      'chat-message',
      { text: 'x'.repeat(10_000) },
      { compressed: true },
    );

    expect(codec.decodeFrame(frame.buffer as ArrayBuffer)).toEqual([
      { type: 'chat-message', text: 'x'.repeat(10_000) },
    ]);
  });

  it('decodes every message of a batch, skipping broken ones', () => {
    const frame = createBatchFrame([
      createServerFrame('creature-health', { id: 1, healthPercent: 50 }, { seed: 1 }),
      new Uint8Array([1, 2, 3, 4, 5, 6]),
      createServerFrame('creature-disappear', { id: 1 }, { seed: 2, compressed: true }),
    ]);

    expect(codec.decodeFrame(frame)).toEqual([
      { type: 'creature-health', id: 1, healthPercent: 50 },
      { type: 'creature-disappear', id: 1 },
    ]);
  });

  it('decodes a view into a larger buffer without changing it', () => {
    const frame = createServerFrame('pong', { t: 1.5 });
    const buffer = Buffer.concat([Buffer.alloc(3), Buffer.from(frame)]).subarray(3);
    const before = Buffer.from(buffer);

    expect(codec.decodeFrame(buffer)).toEqual([{ type: 'pong', t: 1.5 }]);
    expect(buffer).toEqual(before);
  });

  it('drops a message whose code is not in the tables', () => {
    const frame = createServerFrame('players-online', { count: 1 });
    const otherCodec = new FrameCodec({ ...TEST_TABLES, incoming: { welcome: 7 } });

    expect(otherCodec.decodeFrame(frame)).toEqual([]);
  });

  it('returns nothing for frames that are too short or truncated', () => {
    expect(codec.decodeFrame(new Uint8Array([1, 2, 3]))).toEqual([]);
    expect(codec.decodeFrame(createServerFrame('pong', { t: 1 }).subarray(0, 8))).toEqual([]);
  });

  it('reads back the frames it encodes', () => {
    const frame = codec.encodeMessage({ type: 'ping', t: 101065.3 });

    expect(codec.decodeClientFrame(frame)).toEqual([{ type: 'ping', t: 101065.3 }]);
  });

  it('encodes [code, fields], unflagged and masked with its own seed', () => {
    const frame = codec.encodeMessage({ type: 'walk', direction: 'north' });
    const seed = new DataView(frame.buffer).getUint32(0, true);
    const unmasked = frame.slice(4);
    xorMask(unmasked, seed, TEST_TABLES.maskKey);

    expect(unmasked[0]).toBe(0);
    expect(JSON.parse(new TextDecoder().decode(unmasked.subarray(1)))).toEqual([
      TEST_TABLES.outgoing.walk,
      { direction: 'north' },
    ]);
  });

  it('refuses tables where two types share a code', () => {
    const tables = { ...TEST_TABLES, incoming: { welcome: 7, pong: 7 } };

    expect(() => new FrameCodec(tables)).toThrow('Wire code 7 assigned twice');
  });
});
