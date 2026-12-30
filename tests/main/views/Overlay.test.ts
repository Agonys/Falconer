import { Overlay } from '@main/views/Overlay';
import { describe, expect, it, vi } from 'vitest';

const WINDOW = { x: 0, y: 0, width: 1440, height: 900 };
const PANES_AREA = { x: 246, y: 62, width: 1188, height: 832 };

function createOverlay() {
  const page = {
    setBounds: vi.fn(),
    setVisible: vi.fn(),
    isFocused: vi.fn(() => false),
    focus: vi.fn(),
    showState: vi.fn(),
  };
  const host = {
    getWindowBounds: vi.fn(() => WINDOW),
    restoreKeyboard: vi.fn(),
    showModal: vi.fn(),
  };

  return { overlay: new Overlay(page, host), page, host };
}

describe('Overlay', () => {
  it('keeps "Close the app?" up when Alt is let go, and shows the latest window state after', () => {
    const { overlay, page } = createOverlay();
    overlay.show({ kind: 'arrange', area: PANES_AREA, panes: [] });
    overlay.askToClose();
    overlay.show({ kind: 'none' });

    expect(overlay.currentState).toEqual({ kind: 'exit', isRestart: false });
    expect(page.setVisible).toHaveBeenLastCalledWith(true);

    overlay.stopAskingToClose();
    expect(overlay.currentState).toEqual({ kind: 'none' });
    expect(page.setVisible).toHaveBeenLastCalledWith(false);
  });

  it('covers the whole window for Settings and takes the keyboard', () => {
    const { overlay, page } = createOverlay();
    overlay.show({ kind: 'settings' });

    expect(page.setBounds).toHaveBeenCalledWith(WINDOW);
    expect(page.focus).toHaveBeenCalledOnce();
  });

  it('covers the whole window for the changelog too', () => {
    const { overlay, page, host } = createOverlay();
    overlay.show({ kind: 'changelog' });

    expect(page.setBounds).toHaveBeenCalledWith(WINDOW);
    expect(page.focus).toHaveBeenCalledOnce();
    expect(host.showModal).toHaveBeenLastCalledWith(true);
  });

  it('takes Settings down by its own X, without waiting for the window', () => {
    const { overlay, page } = createOverlay();
    overlay.show({ kind: 'settings' });
    overlay.closeSettings();

    expect(overlay.currentState).toEqual({ kind: 'none' });
    expect(page.setVisible).toHaveBeenLastCalledWith(false);
  });

  it('tells the window while a modal covers it, so its top row stops dragging', () => {
    const { overlay, host } = createOverlay();
    overlay.show({ kind: 'settings' });
    overlay.askToClose();
    overlay.stopAskingToClose();
    overlay.closeSettings();

    expect(host.showModal.mock.calls).toEqual([[true], [false]]);
  });

  it('covers only the panes for the Alt covers, and leaves the keyboard where Alt is', () => {
    const { overlay, page } = createOverlay();
    overlay.show({ kind: 'arrange', area: PANES_AREA, panes: [] });

    expect(page.setBounds).toHaveBeenCalledWith(PANES_AREA);
    expect(page.focus).not.toHaveBeenCalled();
  });

  it('gives the keyboard back to the focused pane when it hides with the keyboard', () => {
    const { overlay, page, host } = createOverlay();
    overlay.show({ kind: 'settings' });
    page.isFocused.mockReturnValue(true);
    overlay.show({ kind: 'none' });

    expect(page.setVisible).toHaveBeenLastCalledWith(false);
    expect(host.restoreKeyboard).toHaveBeenCalledOnce();
  });

  it('follows the window size only while it covers the window', () => {
    const { overlay, page } = createOverlay();
    overlay.show({ kind: 'arrange', area: PANES_AREA, panes: [] });
    overlay.fitWindow();
    expect(page.setBounds).toHaveBeenCalledTimes(1);
  });

  it('hides a dead page, keeps what it should show, and shows it once loaded again', () => {
    const { overlay, page } = createOverlay();
    overlay.show({ kind: 'settings' });
    overlay.pageGone();
    expect(page.setVisible).toHaveBeenLastCalledWith(false);

    overlay.askToClose();
    expect(page.setVisible).toHaveBeenLastCalledWith(false);
    expect(overlay.canAsk).toBe(true);

    overlay.pageBack();
    expect(page.showState).toHaveBeenLastCalledWith({ kind: 'exit', isRestart: false });
    expect(page.setVisible).toHaveBeenLastCalledWith(true);
  });

  it('can no longer ask once its page is gone for good', () => {
    const { overlay } = createOverlay();
    overlay.pageGone();
    overlay.pageLost();

    expect(overlay.canAsk).toBe(false);
  });
});
