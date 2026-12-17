import { TWITCH_RESUME_CHANNEL } from '@shared/ipc/twitchPlayerChannels';
import { TWITCH_PLAYER_ORIGIN } from '@shared/twitch/twitchOrigins';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@main/logging/Logger', () => ({
  Logger: { info: () => {}, warn: () => {}, error: () => {} },
}));

interface FakeFrame {
  name: string;
  origin: string;
  parent: unknown;
  isDestroyed: () => boolean;
  send: ReturnType<typeof vi.fn>;
  executeJavaScript: ReturnType<typeof vi.fn>;
}

const windows = vi.hoisted(() => [] as FakeWindow[]);

interface FakeWindow {
  isDestroyed: () => boolean;
  destroy: ReturnType<typeof vi.fn>;
  webContents: {
    mainFrame: object;
    scripts: string[];
    loadURL: ReturnType<typeof vi.fn>;
    executeJavaScript: ReturnType<typeof vi.fn>;
    isCrashed: () => boolean;
    report: (frame: FakeFrame, isPlaying: unknown) => void;
  };
}

vi.mock('electron', () => {
  class BrowserWindow {
    private destroyed = false;
    readonly destroy = vi.fn(() => {
      this.destroyed = true;
    });
    readonly webContents;

    constructor() {
      const listeners = new Map<string, (event: unknown, value: unknown) => void>();
      const scripts: string[] = [];
      this.webContents = {
        mainFrame: {},
        scripts,
        ipc: { on: (channel: string, listener: never) => listeners.set(channel, listener) },
        setFrameRate: vi.fn(),
        setWindowOpenHandler: vi.fn(),
        loadURL: vi.fn(() => Promise.resolve()),
        executeJavaScript: vi.fn((script: string) => {
          scripts.push(script);
          return Promise.resolve();
        }),
        isCrashed: () => false,
        report: (frame: FakeFrame, isPlaying: unknown) =>
          // TWITCH_PLAYING_CHANNEL: the mock is hoisted above the imports.
          listeners.get('twitch-player:playing')?.({ senderFrame: frame }, isPlaying),
      };
      windows.push(this as unknown as FakeWindow);
    }

    isDestroyed(): boolean {
      return this.destroyed;
    }
  }

  return { BrowserWindow, shell: { openExternal: vi.fn() } };
});

const { TwitchPlayers } = await import('@main/views/TwitchPlayers');

/** Lets the page's load and scripts run. */
const settle = () => vi.advanceTimersByTimeAsync(0);

function createPlayers() {
  const onPlaying = vi.fn();
  const onState = vi.fn();
  const players = new TwitchPlayers({ onPlaying, onState });

  return { players, onPlaying, onState };
}

function frameOf(window: FakeWindow, name: string, overrides: Partial<FakeFrame> = {}): FakeFrame {
  return {
    name,
    origin: TWITCH_PLAYER_ORIGIN,
    parent: window.webContents.mainFrame,
    isDestroyed: () => false,
    send: vi.fn(),
    executeJavaScript: vi.fn(() => Promise.resolve('160p30')),
    ...overrides,
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  windows.length = 0;
});

afterEach(() => {
  vi.useRealTimers();
});

describe('TwitchPlayers', () => {
  it('puts every player in one page, on the game site, two by two', async () => {
    const { players } = createPlayers();

    players.setOpen('slot-1', true);
    players.setOpen('slot-4', true);
    await settle();

    expect(windows).toHaveLength(1);
    const [, options] = windows[0].webContents.loadURL.mock.calls[0];
    expect(options).toEqual({ baseURLForDataURL: 'https://huntera.com.br/' });
    expect(windows[0].webContents.scripts).toEqual([
      'addPlayer("slot-1", 0, 0)',
      'addPlayer("slot-4", 640, 360)',
    ]);
  });

  it('takes a closed player out of the page, and closes the page with the last one', async () => {
    const { players } = createPlayers();
    players.setOpen('slot-1', true);
    players.setOpen('slot-2', true);
    await settle();

    players.setOpen('slot-1', false);
    await settle();
    expect(windows[0].webContents.scripts.at(-1)).toBe('removePlayer("slot-1")');
    expect(windows[0].destroy).not.toHaveBeenCalled();

    players.setOpen('slot-2', false);
    expect(windows[0].destroy).toHaveBeenCalledOnce();
    expect(players.states).toEqual([]);
  });

  it('opens a new page for a player after the last one closed', async () => {
    const { players } = createPlayers();
    players.setOpen('slot-1', true);
    players.setOpen('slot-1', false);
    players.setOpen('slot-1', true);
    await settle();

    expect(windows).toHaveLength(2);
    expect(windows[1].webContents.scripts).toEqual(['addPlayer("slot-1", 0, 0)']);
  });

  it('opens no player for an unknown slot', () => {
    const { players } = createPlayers();

    players.setOpen('slot-9', true);

    expect(windows).toHaveLength(0);
    expect(players.states).toEqual([]);
  });

  it("follows each frame's reports, and lowers the quality once", async () => {
    const { players, onPlaying } = createPlayers();
    players.setOpen('slot-2', true);
    await settle();
    const frame = frameOf(windows[0], 'slot-2');

    windows[0].webContents.report(frame, true);
    windows[0].webContents.report(frame, true);

    expect(onPlaying.mock.calls).toEqual([['slot-2', true]]);
    expect(frame.executeJavaScript).toHaveBeenCalledOnce();
    expect(players.states).toEqual([{ slotId: 'slot-2', isOpen: true, isPlaying: true }]);

    players.setOpen('slot-2', false);
    expect(onPlaying.mock.calls.at(-1)).toEqual(['slot-2', false]);
  });

  it("looks for Twitch's player on each report until found, and again once the stream stops", async () => {
    const { players } = createPlayers();
    players.setOpen('slot-1', true);
    await settle();
    const frame = frameOf(windows[0], 'slot-1');
    frame.executeJavaScript.mockResolvedValueOnce(null);
    const report = async (isPlaying: boolean) => {
      windows[0].webContents.report(frame, isPlaying);
      await settle();
    };

    await report(false);
    await report(false);
    await report(true);
    await report(true);
    expect(frame.executeJavaScript).toHaveBeenCalledTimes(2);

    await report(false);
    expect(frame.executeJavaScript).toHaveBeenCalledTimes(3);
  });

  it('ignores reports from other frames', async () => {
    const { players, onPlaying } = createPlayers();
    players.setOpen('slot-1', true);
    await settle();
    const window = windows[0];

    window.webContents.report(frameOf(window, 'slot-1', { origin: 'https://example.com' }), true);
    window.webContents.report(frameOf(window, 'slot-1', { parent: {} }), true);
    window.webContents.report(frameOf(window, 'slot-3'), true);
    window.webContents.report(frameOf(window, 'slot-1'), 'yes');

    expect(onPlaying).not.toHaveBeenCalled();
  });

  it('plays a paused player again', async () => {
    const { players } = createPlayers();
    players.setOpen('slot-1', true);
    await settle();
    const frame = frameOf(windows[0], 'slot-1');
    windows[0].webContents.report(frame, false);

    await vi.advanceTimersByTimeAsync(2_000);

    expect(frame.send).toHaveBeenCalledWith(TWITCH_RESUME_CHANNEL);
  });

  it('stops counting a silent player as playing, then loads it again', async () => {
    const { players, onPlaying } = createPlayers();
    players.setOpen('slot-1', true);
    await settle();
    windows[0].webContents.report(frameOf(windows[0], 'slot-1'), true);

    await vi.advanceTimersByTimeAsync(6_000);
    expect(onPlaying.mock.calls.at(-1)).toEqual(['slot-1', false]);
    expect(windows[0].webContents.scripts).toHaveLength(1);

    await vi.advanceTimersByTimeAsync(16_000);
    expect(windows[0].webContents.scripts).toEqual([
      'addPlayer("slot-1", 0, 0)',
      'addPlayer("slot-1", 0, 0)',
    ]);
  });

  it('closes every player', async () => {
    const { players } = createPlayers();
    players.setOpen('slot-1', true);
    players.setOpen('slot-3', true);
    await settle();

    players.closeAll();

    expect(windows[0].destroy).toHaveBeenCalledOnce();
    expect(players.states).toEqual([]);
  });
});

describe('the players page', () => {
  it('has room for a player per slot, each big enough to autoplay', async () => {
    const { PAGE_SIZE, PLAYER_SIZE, spotOf } = await import('@main/views/twitchPlayersPage');

    expect(PAGE_SIZE).toEqual({ width: 1280, height: 720 });
    expect(PLAYER_SIZE.width).toBeGreaterThanOrEqual(400);
    expect(PLAYER_SIZE.height).toBeGreaterThanOrEqual(300);
    for (const slotId of ['slot-1', 'slot-2', 'slot-3', 'slot-4']) {
      const spot = spotOf(slotId);
      expect(spot).not.toBeNull();
      expect((spot?.x ?? 0) + PLAYER_SIZE.width).toBeLessThanOrEqual(PAGE_SIZE.width);
      expect((spot?.y ?? 0) + PLAYER_SIZE.height).toBeLessThanOrEqual(PAGE_SIZE.height);
    }
  });
});
