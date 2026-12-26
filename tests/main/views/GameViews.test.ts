import { type Covers, type GameView, GameViews } from '@main/views/GameViews';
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

const NO_COVERS: Covers = { areas: [], holes: [], spinners: [] };

type FakeView = GameView & {
  isFocused: ReturnType<typeof vi.fn>;
  finishSizing: () => void;
  finishLoading: () => void;
};

/** Views start loaded unless `isLoading`: then each waits for `finishLoading`. */
function createGameViews({ isLoading = false } = {}) {
  const views = new Map<string, FakeView>();
  const window = {
    createView: vi.fn((slotId: string) => {
      const waiting: (() => void)[] = [];
      let hasLoaded = !isLoading;
      let markLoaded: () => void = () => undefined;
      const loaded = new Promise<void>((resolve) => {
        markLoaded = resolve;
      });
      const view: FakeView = {
        hasLoaded: vi.fn(() => hasLoaded),
        whenLoaded: vi.fn(() => loaded),
        finishLoading: () => {
          hasLoaded = true;
          markLoaded();
        },
        sendToBack: vi.fn(),
        setBounds: vi.fn(),
        setVisible: vi.fn(),
        isFocused: vi.fn(() => false),
        focus: vi.fn(),
        reload: vi.fn(),
        setZoom: vi.fn(),
        pageId: views.size + 1,
        site: {
          callApi: vi.fn(),
          callApiWithoutPage: vi.fn(),
          fetchText: vi.fn(),
          fetchBytes: vi.fn(),
          userAgent: () => 'test',
          isEnteringGame: () => false,
          knownCharacters: () => [],
          rememberCharacters: vi.fn(),
          leaveGame: vi.fn(),
        },
        applySettings: vi.fn(),
        applyWindowSpots: vi.fn(),
        showNotices: vi.fn(),
        destroy: vi.fn(),
        clickLoot: vi.fn(async () => true),
        setHuntFavorite: vi.fn(async () => true),
        bringToFront: vi.fn(),
        finishSizing: () => {
          for (const resolve of waiting.splice(0)) resolve();
        },
        waitForSize: vi.fn(() => new Promise<void>((resolve) => waiting.push(resolve))),
        waitForNextFrame: vi.fn(() => Promise.resolve()),
      };
      views.set(slotId, view);

      return view;
    }),
    focusShell: vi.fn(),
    cover: vi.fn((_covers: Covers) => Promise.resolve()),
    keepOnTop: vi.fn(),
  };
  const gameViews = new GameViews(window);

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
    expect(views.get('slot-1')?.focus).not.toHaveBeenCalled();
    // Asked before the page was back: it takes the keyboard as it is placed.
    gameViews.place([{ slotId: 'slot-1', bounds: BOUNDS, zoom: 1 }]);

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

/** From the grid to one pane, all the way: grown behind the tiles and raised. */
async function growToSingle(gameViews: GameViews, views: Map<string, FakeView>, slotId: string) {
  const placed = placeSingle(gameViews, slotId);
  await coversDrawn();
  views.get(slotId)?.finishSizing();
  await coversDrawn();
  views.get(slotId)?.finishSizing();
  await placed;
}

function hasShownCovers(window: { cover: ReturnType<typeof vi.fn> }): boolean {
  return window.cover.mock.calls.some(([covers]) => covers.areas.length > 0);
}

describe('GameViews switching without flicker', () => {
  it('covers each tile and the gaps on the way to the tiles, and shows them all together', async () => {
    const { gameViews, window, views } = createGameViews();
    await placeGrid(gameViews);
    await growToSingle(gameViews, views, 'slot-1');
    window.cover.mockClear();

    const grid = placeGrid(gameViews);
    // The gaps too (the tiles fill FULL), until a frame with the moved views has been drawn.
    const withGaps = { areas: [FULL, ...TILES], holes: [], spinners: TILES };
    const whole = { areas: TILES, holes: [], spinners: TILES };
    expect(window.cover).toHaveBeenLastCalledWith(withGaps);
    expect(views.get('slot-2')?.setBounds).not.toHaveBeenLastCalledWith(TILES[1]);
    await coversDrawn();
    expect(views.get('slot-2')?.setBounds).toHaveBeenLastCalledWith(TILES[1]);
    await coversDrawn();
    expect(window.cover).toHaveBeenLastCalledWith(whole);

    views.get('slot-1')?.finishSizing();
    await coversDrawn();
    expect(window.cover).toHaveBeenLastCalledWith(whole);
    for (const view of views.values()) view.finishSizing();
    await grid;
    expect(window.cover).toHaveBeenLastCalledWith(NO_COVERS);
  });

  it('grows the chosen tile behind the others, then raises it in one step', async () => {
    const { gameViews, window, views } = createGameViews();
    await placeGrid(gameViews);
    window.cover.mockClear();
    const chosen = views.get('slot-1');

    const placed = placeSingle(gameViews, 'slot-1');
    expect(window.cover).toHaveBeenCalledWith({
      areas: [FULL],
      holes: TILES.slice(1),
      spinners: [TILE],
    });
    expect(chosen?.setBounds).not.toHaveBeenCalledWith(FULL);
    await coversDrawn();

    expect(chosen?.sendToBack).toHaveBeenCalledOnce();
    expect(chosen?.setBounds).toHaveBeenLastCalledWith(FULL);
    expect(chosen?.bringToFront).not.toHaveBeenCalled();
    expect(views.get('slot-2')?.setBounds).toHaveBeenLastCalledWith(TILES[1]);

    chosen?.finishSizing();
    await coversDrawn();
    // On top, but covered until it has drawn there.
    expect(chosen?.bringToFront).toHaveBeenCalledOnce();
    expect(window.cover).toHaveBeenLastCalledWith({
      areas: [FULL],
      holes: [],
      spinners: [FULL],
    });
    chosen?.finishSizing();
    await placed;
    expect(window.keepOnTop).toHaveBeenCalled();
    for (const slotId of ['slot-2', 'slot-3', 'slot-4']) {
      expect(views.get(slotId)?.setBounds).toHaveBeenLastCalledWith(FULL);
      expect(views.get(slotId)?.setVisible).toHaveBeenLastCalledWith(true);
    }
    expect(window.cover).toHaveBeenLastCalledWith(NO_COVERS);
  });

  it('switches between single panes by bringing one to the front, with no cover', async () => {
    const { gameViews, window, views } = createGameViews();
    await placeGrid(gameViews);
    await growToSingle(gameViews, views, 'slot-1');
    window.cover.mockClear();

    await placeSingle(gameViews, 'slot-3');

    expect(views.get('slot-3')?.bringToFront).toHaveBeenCalledOnce();
    expect(views.get('slot-3')?.waitForSize).not.toHaveBeenCalled();
    expect(window.cover).toHaveBeenLastCalledWith(NO_COVERS);
  });

  it('shows a small resize as it happens (dragging the window edge)', async () => {
    const { gameViews, window } = createGameViews();
    await placeSingle(gameViews, 'slot-1');
    window.cover.mockClear();

    await placeSingle(gameViews, 'slot-1');
    await gameViews.place([{ slotId: 'slot-1', bounds: { ...FULL, width: 1580 }, zoom: 1 }]);

    expect(hasShownCovers(window)).toBe(false);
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
    expect(window.cover).toHaveBeenLastCalledWith({
      areas: [TILES[1]],
      holes: [],
      spinners: [TILES[1]],
    });
    views.get('slot-2')?.finishSizing();
    await placed;
    expect(window.cover).toHaveBeenLastCalledWith(NO_COVERS);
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
    expect(window.cover.mock.calls.filter(([covers]) => covers.areas.length === 0)).toHaveLength(1);
  });

  it('covers each tile with a spinner until its page has loaded and drawn', async () => {
    const { gameViews, window, views } = createGameViews({ isLoading: true });
    const grid = placeGrid(gameViews);
    await coversDrawn();
    expect(window.cover).toHaveBeenLastCalledWith({ areas: TILES, holes: [], spinners: TILES });
    const first = views.get('slot-1');
    expect(first?.waitForSize).not.toHaveBeenCalled();

    first?.finishLoading();
    await coversDrawn();
    expect(first?.waitForSize).toHaveBeenCalledOnce();
    first?.finishSizing();
    await coversDrawn();
    const rest = TILES.slice(1);
    expect(window.cover).toHaveBeenLastCalledWith({ areas: rest, holes: [], spinners: rest });

    for (const view of views.values()) {
      view.finishLoading();
      await coversDrawn();
      view.finishSizing();
    }
    await grid;
    expect(window.cover).toHaveBeenLastCalledWith(NO_COVERS);
  });

  it("reloads a slot's game page, and nothing for a slot without one", () => {
    const { gameViews, views } = createGameViews();
    gameViews.place([{ slotId: 'slot-1', bounds: BOUNDS, zoom: 1 }]);

    gameViews.reload('slot-1');
    gameViews.reload('slot-9');

    expect(views.get('slot-1')?.reload).toHaveBeenCalledOnce();
  });
});
