import { Logger } from '@main/logging/Logger';
import { logPageMessages } from '@main/logging/logPageMessages';
import { namePage } from '@main/logging/pageNames';
import type { WebContents } from 'electron';
import { afterEach, describe, expect, it, vi } from 'vitest';

type ConsoleMessage = {
  level: 'info' | 'warning' | 'error' | 'debug';
  message: string;
  sourceId?: string;
  lineNumber?: number;
  frame?: object;
};

function createPage() {
  const mainFrame = {};
  let onConsoleMessage: (details: ConsoleMessage) => void = () => {};
  const contents = {
    id: 1,
    mainFrame,
    on: (_event: string, listener: typeof onConsoleMessage) => {
      onConsoleMessage = listener;
    },
  } as unknown as WebContents;
  namePage(contents, 'window');
  logPageMessages(contents);

  return {
    print: (details: ConsoleMessage) => onConsoleMessage({ frame: mainFrame, ...details }),
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('logPageMessages', () => {
  it("logs the window's own messages at every level, without the prefix", () => {
    const page = vi.spyOn(Logger, 'page');
    createPage().print({ level: 'info', message: '[falconer] layout single → grid' });
    expect(page).toHaveBeenCalledWith('info', 'window', 'layout single → grid');
  });

  it("logs anyone else's warnings and errors with their place in the code", () => {
    const page = vi.spyOn(Logger, 'page');
    createPage().print({
      level: 'error',
      message: 'Uncaught TypeError: x is undefined',
      sourceId: 'index.js',
      lineNumber: 12,
    });
    expect(page).toHaveBeenCalledWith(
      'error',
      'window',
      'Uncaught TypeError: x is undefined (index.js:12)',
    );
  });

  it("skips anyone else's plain messages", () => {
    const page = vi.spyOn(Logger, 'page');
    createPage().print({ level: 'info', message: 'Download the Svelte devtools' });
    expect(page).not.toHaveBeenCalled();
  });

  it('skips what the DevTools window says about itself', () => {
    const page = vi.spyOn(Logger, 'page');
    createPage().print({ level: 'warning', message: 'No handler', sourceId: 'devtools://a.js' });
    expect(page).not.toHaveBeenCalled();
  });

  it('skips messages from frames inside the page', () => {
    const page = vi.spyOn(Logger, 'page');
    createPage().print({ level: 'error', message: 'ad blocked', frame: {} });
    expect(page).not.toHaveBeenCalled();
  });
});
