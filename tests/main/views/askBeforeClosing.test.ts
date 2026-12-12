import { EventEmitter } from 'node:events';
import { Settings } from '@main/settings/Settings';
import { askBeforeClosing } from '@main/views/askBeforeClosing';
import type { Overlay } from '@main/views/Overlay';
import type { OverlayState } from '@shared/overlay/OverlayState';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import type { BrowserWindow } from 'electron';
import { describe, expect, it, vi } from 'vitest';

function setUp() {
  const window = Object.assign(new EventEmitter(), { close: vi.fn() });
  let state: OverlayState = { kind: 'settings' };
  const overlay = {
    get currentState() {
      return state;
    },
    askToClose: vi.fn(() => {
      state = { kind: 'exit' };
    }),
    stopAskingToClose: vi.fn(),
  };
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const file = { load: () => DEFAULT_APP_SETTINGS, save: vi.fn() };
  const settings = new Settings(file, logger);
  const question = askBeforeClosing(
    window as unknown as BrowserWindow,
    overlay as unknown as Overlay,
    settings,
    logger,
  );
  const close = () => {
    const event = { preventDefault: vi.fn() };
    window.emit('close', event);

    return event;
  };

  return { window, overlay, settings, question, close };
}

describe('askBeforeClosing', () => {
  it('stops the close and asks, then stops asking on Cancel', () => {
    const { overlay, question, close, window } = setUp();

    expect(close().preventDefault).toHaveBeenCalled();
    expect(overlay.askToClose).toHaveBeenCalledOnce();
    expect(close().preventDefault).toHaveBeenCalled();
    expect(overlay.askToClose).toHaveBeenCalledOnce();

    question.answer({ shouldClose: false, dontAskAgain: false });
    expect(overlay.stopAskingToClose).toHaveBeenCalledOnce();
    expect(window.close).not.toHaveBeenCalled();
  });

  it('closes once confirmed, and with "Don\'t ask again" never asks again', () => {
    const { settings, question, close, window } = setUp();
    close();

    question.answer({ shouldClose: true, dontAskAgain: true });

    expect(window.close).toHaveBeenCalledOnce();
    expect(settings.current.general.askBeforeClosing).toBe(false);
    expect(close().preventDefault).not.toHaveBeenCalled();
  });
});
