import { type GameView, GameViews } from '@main/views/GameViews';
import { describe, expect, it, vi } from 'vitest';

const BOUNDS = { x: 246.4, y: 62.6, width: 509.5, height: 320 };

function createGameViews() {
  const views = new Map<string, GameView & { isFocused: ReturnType<typeof vi.fn> }>();
  const window = {
    createView: vi.fn((slotId: string) => {
      const view = {
        setBounds: vi.fn(),
        setVisible: vi.fn(),
        isFocused: vi.fn(() => false),
        focus: vi.fn(),
        setZoom: vi.fn(),
        pageId: views.size + 1,
        applySettings: vi.fn(),
        applyWindowSpots: vi.fn(),
        destroy: vi.fn(),
      };
      views.set(slotId, view);

      return view;
    }),
    focusShell: vi.fn(),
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
