import { EventEmitter } from 'node:events';
import { Settings } from '@main/settings/Settings';
import type { Overlay } from '@main/views/Overlay';
import type { OverlayState } from '@shared/overlay/OverlayState';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import type { BrowserWindow } from 'electron';
import { describe, expect, it, vi } from 'vitest';

/** A fresh module each time: a confirmed quit stays confirmed for the rest of the process. */
async function setUp(askBeforeClosingSetting = true) {
  vi.resetModules();
  const { askBeforeClosing } = await import('@main/views/askBeforeClosing');

  const close = () => {
    const event = { preventDefault: vi.fn() };
    window.emit('close', event);

    return event;
  };
  // A real close runs the 'close' listeners: what `restart()` relies on.
  const window = Object.assign(new EventEmitter(), { close: vi.fn(close) });
  let state: OverlayState = { kind: 'settings' };
  const overlay = {
    canAsk: true,
    get currentState() {
      return state;
    },
    askToClose: vi.fn((isRestart = false) => {
      state = { kind: 'exit', isRestart };
    }),
    stopAskingToClose: vi.fn(() => {
      state = { kind: 'settings' };
    }),
  };
  const general = { ...DEFAULT_APP_SETTINGS.general, askBeforeClosing: askBeforeClosingSetting };
  const file = { load: () => ({ ...DEFAULT_APP_SETTINGS, general }), save: vi.fn() };
  const settings = new Settings(file);
  const relaunch = vi.fn();
  const question = askBeforeClosing(
    window as unknown as BrowserWindow,
    overlay as unknown as Overlay,
    settings,
    relaunch,
  );

  return { window, overlay, settings, question, close, relaunch };
}

describe('askBeforeClosing', () => {
  it('lets the close go through when the overlay is gone for good', async () => {
    const { close, overlay } = await setUp();
    overlay.canAsk = false;

    expect(close().preventDefault).not.toHaveBeenCalled();
    expect(overlay.askToClose).not.toHaveBeenCalled();
  });

  it('stops the close and asks, then stops asking on Cancel', async () => {
    const { overlay, question, close, window } = await setUp();

    expect(close().preventDefault).toHaveBeenCalled();
    expect(overlay.askToClose).toHaveBeenCalledOnce();
    expect(close().preventDefault).toHaveBeenCalled();
    expect(overlay.askToClose).toHaveBeenCalledOnce();

    question.answer({ shouldClose: false, dontAskAgain: false });
    expect(overlay.stopAskingToClose).toHaveBeenCalledOnce();
    expect(window.close).not.toHaveBeenCalled();
  });

  it('asks "Restart the app?" for a restart, and opens the app again once confirmed', async () => {
    const { overlay, question, relaunch } = await setUp();

    question.restart();
    expect(overlay.askToClose).toHaveBeenCalledWith(true);
    expect(relaunch).not.toHaveBeenCalled();

    question.answer({ shouldClose: true, dontAskAgain: false });
    expect(relaunch).toHaveBeenCalledOnce();
  });

  it('forgets a cancelled restart: the next close only closes', async () => {
    const { overlay, question, close, relaunch } = await setUp();
    question.restart();
    question.answer({ shouldClose: false, dontAskAgain: false });

    close();
    expect(overlay.askToClose).toHaveBeenLastCalledWith(false);
    question.answer({ shouldClose: true, dontAskAgain: false });
    expect(relaunch).not.toHaveBeenCalled();
  });

  it('restarts at once when it never asks before closing', async () => {
    const { overlay, question, relaunch } = await setUp(false);

    question.restart();

    expect(overlay.askToClose).not.toHaveBeenCalled();
    expect(relaunch).toHaveBeenCalledOnce();
  });

  it('keeps asking after a plain "Close"', async () => {
    const { settings, question, close, window } = await setUp();
    close();

    question.answer({ shouldClose: true, dontAskAgain: false });

    expect(window.close).toHaveBeenCalledOnce();
    expect(settings.current.general.askBeforeClosing).toBe(true);
  });

  it('closes once confirmed, and with "Don\'t ask again" never asks again', async () => {
    const { settings, question, close, window } = await setUp();
    close();

    question.answer({ shouldClose: true, dontAskAgain: true });

    expect(window.close).toHaveBeenCalledOnce();
    expect(settings.current.general.askBeforeClosing).toBe(false);
    expect(close().preventDefault).not.toHaveBeenCalled();
  });
});
