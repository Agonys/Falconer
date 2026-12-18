import { HuntLootListController } from '@features/huntLoot/page/HuntLootListController';
import type { DomObserver } from '@page/dom/DomObserver';
import { PageSettings } from '@page/PageSettings';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { afterEach, describe, expect, it, vi } from 'vitest';

function fakeDocument() {
  const rootClasses = new Set<string>();
  const style = { id: '', textContent: '' };
  const document = {
    documentElement: {
      classList: {
        toggle: (name: string, isOn: boolean) =>
          isOn ? rootClasses.add(name) : rootClasses.delete(name),
      },
    },
    head: { append: () => {} },
    createElement: () => style,
    querySelectorAll: () => [],
  };

  return { document, rootClasses, style };
}

describe('HuntLootListController', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  // A list the game redraws must be styled from the start, or its rows fade in again.
  it('styles lists through a class on <html>, set before any list exists', () => {
    vi.useFakeTimers();
    const { document, rootClasses, style } = fakeDocument();
    vi.stubGlobal('document', document);
    const settings = new PageSettings();
    const domObserver = { onChangedFrame: () => {} } as unknown as DomObserver;

    new HuntLootListController(settings, domObserver).init();

    expect(rootClasses.has('falconer-hunt-loot')).toBe(true);
    expect(style.textContent).toContain('html.falconer-hunt-loot .hunt-loot .hunt-loot-entry');
    expect(style.textContent).not.toContain('transition:');

    settings.apply({ ...DEFAULT_APP_SETTINGS.gameViews, huntLootList: false });

    expect(rootClasses.has('falconer-hunt-loot')).toBe(false);
  });
});
