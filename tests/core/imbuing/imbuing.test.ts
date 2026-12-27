import { createImbuementMessage } from '@core/imbuing/createImbuementMessage';
import type { ImbuingAction } from '@core/imbuing/ImbuingAction';
import { playerInventory } from '@core/messages/handlers/equipment';
import { imbuementResult, imbuementShrine } from '@core/messages/handlers/imbuing';
import { createSessionState } from '@core/session/SessionState';
import { describe, expect, test } from 'vitest';

const HOUR_MS = 3_600_000;
const HELMET = {
  uid: 1,
  itemId: 100,
  count: 1,
  name: 'test helmet',
  slot: 'helmet',
  imbuementSlots: 2,
  imbuable: [{ category: 'mana-leech', maxTier: 3 }],
  imbuements: [
    { slot: 1, id: 'test-1', name: 'Basic Test', remainingMs: 30 * HOUR_MS, totalMs: 40 },
  ],
};
const OFFER = {
  id: 'test-1',
  name: 'Basic Test',
  category: 'mana-leech',
  tier: 1,
  description: 'Does a thing.',
  price: 5000,
  protectionPrice: 10000,
  successPercent: 90,
  goldTokenPrice: 2,
  materials: [{ itemId: 200, name: 'test part', count: 25, available: 40 }],
};
const SHRINE = {
  type: 'imbuement-shrine',
  removeCost: 15000,
  goldTokenItemId: 300,
  goldTokensAvailable: 4,
  durationMs: 20 * HOUR_MS,
  maxDurationMs: 60 * HOUR_MS,
  offers: [OFFER],
};
const TARGET = { place: { container: 'equipment' as const, slot: 'helmet' }, uid: 1 };
const APPLY: ImbuingAction = {
  type: 'apply',
  target: TARGET,
  slot: 0,
  imbuementId: 'test-1',
  protect: true,
  useGoldTokens: false,
  durationMultiplier: 3,
};

function createState() {
  const state = createSessionState();
  state.scenarioId = 'main-city';
  playerInventory.handle(
    {
      type: 'player-inventory',
      slots: [{ uid: 2, itemId: 200, count: 10, name: 'test part' }],
      satchel: [{ uid: 3, itemId: 200, count: 5, name: 'test part' }],
      equipment: { helmet: HELMET },
      gold: 0,
    },
    state,
  );
  imbuementShrine.handle(SHRINE, state);

  return state;
}

describe('imbuement handlers', () => {
  test('keeps the shrine, with what was carried when it answered', () => {
    const { imbuing } = createState();

    expect(imbuing.shrine?.offers).toEqual([OFFER]);
    expect(imbuing.carriedThen).toEqual({ 200: 15 });
    expect(imbuing.answers).toBe(1);
  });

  test('leaves out an offer it cannot read whole', () => {
    const state = createSessionState();
    imbuementShrine.handle({ ...SHRINE, offers: [{ ...OFFER, materials: [{}] }] }, state);

    expect(state.imbuing.shrine?.offers).toEqual([]);
  });

  test('refuses a shrine without its duration', () => {
    const state = createSessionState();

    expect(imbuementShrine.handle({ ...SHRINE, durationMs: 0 }, state)).toBe(false);
  });

  test('numbers the results', () => {
    const state = createSessionState();
    imbuementResult.handle({ type: 'imbuement-result', ok: false, message: 'No.' }, state);
    imbuementResult.handle({ type: 'imbuement-result', ok: true, message: 'Yes.' }, state);

    expect(state.imbuing.result).toEqual({ ok: true, message: 'Yes.', number: 2 });
  });
});

describe('createImbuementMessage', () => {
  test('opens the shrine', () => {
    const message = createImbuementMessage(createState(), { type: 'open' });

    expect(message).toEqual({ type: 'imbuement-open' });
  });

  test('asks nothing outside the city', () => {
    const state = createState();
    state.scenarioId = 'test-hunt';

    expect(createImbuementMessage(state, { type: 'open' })).toBeNull();
    expect(createImbuementMessage(state, APPLY)).toBeNull();
  });

  test('applies as the game page does', () => {
    expect(createImbuementMessage(createState(), APPLY)).toEqual({
      type: 'imbuement-apply',
      ref: { container: 'equipment', slot: 'helmet' },
      slot: 0,
      imbuementId: 'test-1',
      protect: true,
      useGoldTokens: false,
      durationMultiplier: 3,
    });
  });

  test('adds hours only while they fit the slot', () => {
    const state = createState();

    expect(createImbuementMessage(state, { ...APPLY, slot: 1, durationMultiplier: 1 })).toEqual(
      expect.objectContaining({ slot: 1, durationMultiplier: 1 }),
    );
    expect(createImbuementMessage(state, { ...APPLY, slot: 1, durationMultiplier: 2 })).toBeNull();
  });

  test('clears a filled slot only', () => {
    const state = createState();
    const clear = { type: 'clear' as const, target: TARGET };

    expect(createImbuementMessage(state, { ...clear, slot: 1 })).toEqual({
      type: 'imbuement-clear',
      ref: TARGET.place,
      slot: 1,
    });
    expect(createImbuementMessage(state, { ...clear, slot: 0 })).toBeNull();
  });

  test('sends nothing once the item or the offer is not as clicked', () => {
    const state = createState();
    const other = { ...TARGET, uid: 9 };

    expect(createImbuementMessage(state, { ...APPLY, target: other })).toBeNull();
    expect(createImbuementMessage(state, { ...APPLY, slot: 2 })).toBeNull();
    expect(createImbuementMessage(state, { ...APPLY, imbuementId: 'gone-1' })).toBeNull();
  });
});
