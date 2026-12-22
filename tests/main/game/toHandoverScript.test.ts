import { runInNewContext } from 'node:vm';
import { toHandoverScript } from '@main/game/toHandoverScript';
import { describe, expect, it, vi } from 'vitest';

const ADMISSION = { ticket: 'abc', websocketUrl: 'wss://w1.example/ws/1/', character: { id: 1 } };

function createPage(pathname: string) {
  const stored: Record<string, string> = {};
  const unloads: Array<() => void> = [];
  const page = {
    location: { pathname, assign: vi.fn() },
    sessionStorage: { setItem: (key: string, value: string) => (stored[key] = value) },
    addEventListener: (_type: string, listener: () => void) => unloads.push(listener),
  };

  const unload = (): void => {
    for (const listener of unloads) listener();
  };

  return { page, stored, unload };
}

describe('toHandoverScript', () => {
  it('goes to /game, writing the handover only as the page unloads', () => {
    const { page, stored, unload } = createPage('/characters');

    expect(runInNewContext(toHandoverScript(ADMISSION), page)).toBe(true);
    expect(page.location.assign).toHaveBeenCalledExactlyOnceWith('/game');
    expect(stored).toEqual({});

    unload();
    const handover = JSON.parse(stored['tibia-web.admission-handover']);
    expect(handover.admission).toEqual(ADMISSION);
    expect(Date.now() - handover.at).toBeLessThan(1_000);
  });

  it('does nothing on a page already in the game', () => {
    const { page } = createPage('/game');

    expect(runInNewContext(toHandoverScript(ADMISSION), page)).toBe(false);
    expect(page.location.assign).not.toHaveBeenCalled();
  });
});
