import type { ProtocolTables } from '@core/protocol/ProtocolTables';
import { xorMask } from '@core/protocol/xorMask';
import { deflateSync } from 'fflate';

const FLAG_COMPRESSED = 1;
const FLAG_BATCH = 2;

/** Made-up tables: the real ones are read from the live site and never kept. */
export const TEST_TABLES: ProtocolTables = {
  clientVersion: '0.0.0+test',
  maskKey: 1_213_550_164,
  incoming: {
    'creature-appear': 15,
    'player-stats': 16,
    welcome: 7,
    'players-online': 3,
    'chat-message': 12,
    'creature-health': 20,
    'creature-disappear': 21,
    'hunt-catalog': 22,
    'cyclopedia-catalog': 23,
    'instance-enter': 24,
    'hunt-leave-pending': 25,
    'hunt-favorites': 26,
    bosstiary: 27,
    'daily-reward-offer': 28,
    'daily-reward-claimed': 29,
    'training-update': 44,
    'transfer-begin': 47,
    'scenario-terrain': 48,
    'prey-state': 49,
    pong: 40,
  },
  outgoing: {
    authenticate: 2,
    ping: 5,
    walk: 9,
    'twitch-watching': 227,
    'cyclopedia-request': 34,
    'leave-hunt': 39,
    'bosstiary-request': 41,
    'bosstiary-pattern': 42,
    'set-hunt-favorites': 173,
    'claim-daily-reward': 43,
    'equip-item': 45,
    'leave-training': 46,
    logout: 200,
    'depot-open': 48,
    'set-action-slot': 230,
    'select-action-bar-preset': 231,
    'battle-settings': 3,
    'import-action-bar': 232,
    'party-leave': 233,
    'guild-chat-history-request': 234,
    'daily-boss-open': 235,
    'daily-boss-create': 236,
    'daily-boss-join': 237,
    'daily-boss-leave': 238,
    'daily-boss-ready': 239,
    'bestiary-unlock': 240,
    'prey-pick': 241,
    'prey-list-reroll': 242,
    'set-sell-lock': 243,
    'depot-close': 244,
    'sort-depot': 245,
    'account-chest': 246,
    'quick-sell-configure': 247,
    'shop-quick-sell': 248,
    'hunt-sell-skip': 249,
    'set-hunt-sell-rules': 250,
    'start-hunt': 251,
    'party-respond': 252,
    'twitch-open': 253,
    'twitch-broadcast': 254,
    'set-hunt-route': 300,
    'start-hunt-route': 301,
    'stop-hunt-route': 302,
    'imbuement-open': 303,
    'shop-open': 304,
    'valuables-open': 305,
    'market-open': 306,
    'market-browse': 307,
    'market-my-offers': 308,
    'market-my-history': 309,
    'shop-buy': 310,
    'shop-sell': 311,
    'market-create-offer': 312,
    'market-accept-offer': 313,
  },
};

function maskedFrame(flags: number, body: Uint8Array, seed: number): Uint8Array {
  const frame = new Uint8Array(5 + body.length);
  new DataView(frame.buffer).setUint32(0, seed, true);
  frame[4] = flags;
  frame.set(body, 5);
  xorMask(frame.subarray(4), seed, TEST_TABLES.maskKey);

  return frame;
}

/** A frame as the server sends it, built the way the game client decodes it. */
export function createServerFrame(
  type: string,
  fields: Record<string, unknown>,
  { compressed = false, seed = 0x1234_5678 } = {},
): Uint8Array {
  const json = new TextEncoder().encode(JSON.stringify([TEST_TABLES.incoming[type], fields]));

  return compressed
    ? maskedFrame(FLAG_COMPRESSED, deflateSync(json), seed)
    : maskedFrame(0, json, seed);
}

export function createBatchFrame(frames: Uint8Array[], seed = 0x0bad_f00d): Uint8Array {
  const length = frames.reduce((total, frame) => total + 4 + frame.length, 0);
  const body = new Uint8Array(length);
  const view = new DataView(body.buffer);
  let offset = 0;
  for (const frame of frames) {
    view.setUint32(offset, frame.length, true);
    body.set(frame, offset + 4);
    offset += 4 + frame.length;
  }

  return maskedFrame(FLAG_BATCH, body, seed);
}
