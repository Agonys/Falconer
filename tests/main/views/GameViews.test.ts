import { type GameView, GameViews } from '@main/views/GameViews';
import { describe, expect, it, vi } from 'vitest';

const BOUNDS = { x: 246.4, y: 62.6, width: 509.5, height: 320 };
const FULL = { x: 240, y: 60, width: 1600, height: 900 };
const TILE = { x: 240, y: 60, width: 800, height: 450 };
const TILES = [
  TILE,
  { x: 1040, y: 60, width: 800, height: 450 },
  { x: 240, y: 510, width: 800, height: 450 },
  { x: 1040, y: 510, width: 800, height: 450 },
];

/** Lets a placement past its wait for the covers to be drawn. */
const coversDrawn = () => new Promise((resolve) => setTimeout(resolve, 0));

type FakeView = GameView & {
  isFocused: ReturnType<typeof vi.fn>;
  finishSizing: () => void;
};

function createGameViews() {
  const views = new Map<string, FakeView>();
  const window = {
    createView: vi.fn((slotId: string) => {
      const waiting: (() => void)[] = [];
      const view: FakeView = {
        setBounds: vi.fn(),
        setVisible: vi.fn(),
        isFocused: vi.fn(() => false),
        focus: vi.fn(),
        setZoom: vi.fn(),
        pageId: views.size + 1,
        applySettings: vi.fn(),
        applyWindowSpots: vi.fn(),
        destroy: vi.fn(),
        bringToFront: vi.fn(),
        finishSizing: () => {
          for (const resolve of waiting.splice(0)) resolve();
        },
        waitForSize: vi.fn(() => new Promise<void>((resolve) => waiting.push(resolve))),
      };
      views.set(slotId, view);

      return view;
    }),
    focusShell: vi.fn(),
    cover: vi.fn((_areas: unknown[]) => Promise.resolve()),
    keepOnTop: vi.fn(),
  };
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const gameViews = new GameViews(window, logger);

  return { gameViews, window, views };
}

describe('GameViews', () => {
  it('opens one view per slot and reuses it while the slot stays listed', () => {
    const { gameViews, window } = createGameViews();
    gameViews.place([{ slotId: 'slot-1', bounds: BOUNDS, zoom: 1 }]);
    gameViews.place([{ slotId: 'slot-1', bounds: null, zoom: 1 }]);
    gameViews.place([{ slotId: 'slot-1', bounds: BOUNDS, zoom: 1 }]);
    expect(window.createView).toHaveBeenCalledOnce();
  });

  it('closes a view the window no longer lists', () => {
    const { gameViews, views } = createGameViews();
    gameViews.place([
      { slotId: 'slot-1', bounds: BOUNDS, zoom: 1 },
      { slotId: 'slot-2', bounds: null, zoom: 1 },
    ]);
    gameViews.place([{ slotId: 'slot-1', bounds: BOUNDS, zoom: 1 }]);

    expect(views.get('slot-2')?.destroy).toHaveBeenCalledOnce();
    expect(views.get('slot-1')?.destroy).not.toHaveBeenCalled();
  });

  it('hides a view placed nowhere, without closing it', () => {
    const { gameViews, views } = createGameViews();
    gameViews.place([{ slotId: 'slot-1', bounds: null, zoom: 1 }]);
    const view = views.get('slot-1');

    expect(view?.setVisible).toHaveBeenLastCalledWith(false);
    expect(view?.destroy).not.toHaveBeenCalled();
  });

  it('places a view on whole pixels', () => {
    const { gameViews, views } = createGameViews();
    gameViews.place([{ slotId: 'slot-1', bounds: BOUNDS, zoom: 1 }]);
    expect(views.get('slot-1')?.setBounds).toHaveBeenCalledWith({
      x: 246,
      y: 63,
      width: 510,
      height: 320,
    });
  });

  it('gives the keyboard back to the window when it hides the page that has it', () => {
    const { gameViews, window, views } = createGameViews();
    gameViews.place([{ slotId: 'slot-1', bounds: BOUNDS, zoom: 1 }]);
    views.get('slot-1')?.isFocused.mockReturnValue(true);
    gameViews.place([{ slotId: 'slot-1', bounds: null, zoom: 1 }]);
    expect(window.focusShell).toHaveBeenCalledOnce();
  });

  it("gives the keyboard to the focused pane's page only while the page is on screen", () => {
    const { gameViews, window, views } = createGameViews();
    gameViews.place([{ slotId: 'slot-1', bounds: null, zoom: 1 }]);
    gameViews.focus('slot-1');
    gameViews.place([{ slotId: 'slot-1', bounds: BOUNDS, zoom: 1 }]);
    gameViews.focus('slot-1');

    expect(window.focusShell).toHaveBeenCalledOnce();
    expect(views.get('slot-1')?.focus).toHaveBeenCalledOnce();
  });
});

/** The four slots, in a 2×2 grid, once loaded (their first placement is never covered). */
function placeGrid(gameViews: GameViews) {
  return gameViews.place(
    TILES.map((bounds, index) => ({ slotId: `slot-${index + 1}`, bounds, zoom: 0.5 })),
  );
}

function placeSingle(gameViews: GameViews, shownSlotId: string) {
  return gameViews.place(
    [1, 2, 3, 4].map((number) => {
      const slotId = `slot-${number}`;

      return { slotId, bounds: slotId === shownSlotId ? FULL : null, zoom: 1 };
    }),
  );
}

describe('GameViews switching without flicker', () => {
  it('covers where a view leaves too, until it has moved', async () => {
    const { gameViews, window, views } = createGameViews();
    await placeGrid(gameViews);
    const single = placeSingle(gameViews, 'slot-1');
    await coversDrawn();
    views.get('slot-1')?.finishSizing();
    await single;
    window.cover.mockClear();

    const grid = placeGrid(gameViews);
    expect(window.cover).toHaveBeenCalledWith([...TILES, FULL]);
    await coversDrawn();
    expect(window.cover).toHaveBeenLastCalledWith(TILES);
    for (const view of views.values()) view.finishSizing();
    await grid;
    expect(window.cover).toHaveBeenLastCalledWith([]);
  });

  it('covers a view that changes zoom until it has drawn at its new size', async () => {
    const { gameViews, window, views } = createGameViews();
    await placeGrid(gameViews);
    window.cover.mockClear();

    const placed = placeSingle(gameViews, 'slot-1');
    expect(views.get('slot-1')?.setBounds).not.toHaveBeenCalledWith(FULL);
    await coversDrawn();

    expect(window.cover).toHaveBeenLastCalledWith([FULL]);
    expect(views.get('slot-1')?.setBounds).toHaveBeenLastCalledWith(FULL);
    views.get('slot-1')?.finishSizing();
    await placed;
    expect(window.cover).toHaveBeenLastCalledWith([]);
  });

  it('keeps the other views behind the shown one at its size, in front of none', async () => {
    const { gameViews, window, views } = createGameViews();
    await placeGrid(gameViews);
    const placed = placeSingle(gameViews, 'slot-1');
    await coversDrawn();
    views.get('slot-1')?.finishSizing();
    await placed;

    for (const slotId of ['slot-2', 'slot-3', 'slot-4']) {
      expect(views.get(slotId)?.setBounds).toHaveBeenLastCalledWith(FULL);
      expect(views.get(slotId)?.setVisible).toHaveBeenLastCalledWith(true);
    }
    expect(views.get('slot-1')?.bringToFront).toHaveBeenCalledOnce();
    expect(window.keepOnTop).toHaveBeenCalled();
  });

  it('switches between single panes by bringing one to the front, with no cover', async () => {
    const { gameViews, window, views } = createGameViews();
    await placeGrid(gameViews);
    const placed = placeSingle(gameViews, 'slot-1');
    await coversDrawn();
    views.get('slot-1')?.finishSizing();
    await placed;
    window.cover.mockClear();

    await placeSingle(gameViews, 'slot-3');

    expect(views.get('slot-3')?.bringToFront).toHaveBeenCalledOnce();
    expect(views.get('slot-3')?.waitForSize).not.toHaveBeenCalled();
    expect(window.cover).toHaveBeenLastCalledWith([]);
  });

  it('shows a small resize as it happens (dragging the window edge)', async () => {
    const { gameViews, window } = createGameViews();
    await placeSingle(gameViews, 'slot-1');
    window.cover.mockClear();

    await placeSingle(gameViews, 'slot-1');
    await gameViews.place([{ slotId: 'slot-1', bounds: { ...FULL, width: 1580 }, zoom: 1 }]);

    expect(window.cover).not.toHaveBeenCalledWith([expect.anything()]);
  });

  it('covers a view that was hidden, as Chromium only sizes it once shown', async () => {
    const { gameViews, window, views } = createGameViews();
    await gameViews.place([
      { slotId: 'slot-1', bounds: TILES[0], zoom: 0.5 },
      { slotId: 'slot-2', bounds: TILES[1], zoom: 0.5 },
    ]);
    await gameViews.place([
      { slotId: 'slot-1', bounds: TILES[0], zoom: 0.5 },
      { slotId: 'slot-2', bounds: null, zoom: 0.5 },
    ]);
    window.cover.mockClear();

    const placed = gameViews.place([
      { slotId: 'slot-1', bounds: TILES[0], zoom: 0.5 },
      { slotId: 'slot-2', bounds: TILES[1], zoom: 0.5 },
    ]);

    await coversDrawn();
    expect(window.cover).toHaveBeenLastCalledWith([TILES[1]]);
    views.get('slot-2')?.finishSizing();
    await placed;
    expect(window.cover).toHaveBeenLastCalledWith([]);
  });

  it('lets a newer placement replace one still waiting for its covers', async () => {
    const { gameViews, window, views } = createGameViews();
    await placeGrid(gameViews);
    const first = placeSingle(gameViews, 'slot-1');
    const second = placeSingle(gameViews, 'slot-1');
    window.cover.mockClear();
    await coversDrawn();

    expect(views.get('slot-1')?.waitForSize).toHaveBeenCalledOnce();
    views.get('slot-1')?.finishSizing();
    await Promise.all([first, second]);
    expect(window.cover.mock.calls.filter(([areas]) => areas.length === 0)).toHaveLength(1);
  });
});
