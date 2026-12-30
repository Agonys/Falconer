import type { Changelog } from '@main/changelog/Changelog';
import type { InvokeHandler } from '@main/ipc/InvokeHandler';

interface ChangelogHandlers {
  'overlay:changelog': InvokeHandler<'overlay:changelog'>;
  'overlay:close-changelog': InvokeHandler<'overlay:close-changelog'>;
}

const isNull = (request: unknown): request is null => request === null;

/** The overlay's changelog window; `close` takes it off the screen. */
export function createChangelogHandlers(
  changelog: Changelog,
  close: () => void,
): ChangelogHandlers {
  return {
    'overlay:changelog': {
      isValidRequest: isNull,
      handle: () => ({ unseen: changelog.unseen, all: changelog.all }),
    },
    'overlay:close-changelog': {
      isValidRequest: isNull,
      handle: () => {
        changelog.markSeen();
        close();

        return undefined;
      },
    },
  };
}
