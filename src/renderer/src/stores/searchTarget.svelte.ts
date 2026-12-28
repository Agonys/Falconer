import { findSearchField } from '@renderer/navigation/findSearchField';

/** What can change which field Ctrl+F goes to: panes picked and resized, dialogs, hidden parts. */
const WATCHED_ATTRIBUTES = ['data-search-scope', 'class', 'style', 'hidden', 'open'];
const WATCHED_EVENTS = ['focusin', 'focusout', 'toggle', 'resize'];

/** The field Ctrl+F would go to now: the one that shows the key. Looked up once a frame at most. */
class SearchTarget {
  current = $state.raw<HTMLInputElement | null>(null);

  follow(): () => void {
    let frame: number | null = null;

    const find = () => {
      frame = null;
      this.current = findSearchField(document);
    };
    const schedule = () => {
      frame ??= requestAnimationFrame(find);
    };

    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributeFilter: WATCHED_ATTRIBUTES,
    });
    // Captured: a popover's toggle doesn't bubble.
    for (const type of WATCHED_EVENTS) window.addEventListener(type, schedule, true);
    schedule();

    return () => {
      observer.disconnect();
      for (const type of WATCHED_EVENTS) window.removeEventListener(type, schedule, true);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }
}

export const searchTarget = new SearchTarget();
