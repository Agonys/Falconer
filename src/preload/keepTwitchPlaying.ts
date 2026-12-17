/**
 * Runs in the main world of the game's Twitch player frame, before Twitch's scripts (through
 * `contextBridge.executeInMainWorld`, which serializes it: it must stay self-contained).
 *
 * Twitch pauses an embedded player its IntersectionObserver sees as covered, out of view or under
 * 300 × 150 (a clipped frame is reported as 0 × 0). This observer always reports the player as
 * fully in view at its real size: the game's window can be minimized and the stream keeps
 * playing. Shown, that's what the browser sees anyway. See src/features/twitchPlayer/README.md.
 */
export function keepTwitchPlaying(): void {
  interface Rect {
    width: number;
    height: number;
  }
  interface Entry {
    target: unknown;
    boundingClientRect: Rect;
  }
  type Callback = (entries: Entry[], observer: unknown) => void;
  type ObserverClass = new (callback: Callback, options?: unknown) => object;
  interface PlayerWindow {
    IntersectionObserver: ObserverClass;
  }

  const page = globalThis as unknown as PlayerWindow;
  const NativeObserver = page.IntersectionObserver;

  /** Each target's last size seen: out of view, the browser reports 0 × 0. */
  const sizes = new WeakMap<object, Rect>();
  const hasArea = (rect: Rect): boolean => rect.width > 0 && rect.height > 0;
  const sizeOf = (entry: Entry): Rect => {
    const target = entry.target as { getBoundingClientRect?: () => Rect } | null;
    const live = target?.getBoundingClientRect?.();
    if (live && hasArea(live)) return live;

    return (target && sizes.get(target)) ?? entry.boundingClientRect;
  };
  const remember = (entry: Entry): void => {
    if (entry.target && hasArea(entry.boundingClientRect)) {
      sizes.set(entry.target, entry.boundingClientRect);
    }
  };

  const inView = (entry: Entry): Entry =>
    new Proxy(entry, {
      get(target, key) {
        if (key === 'isVisible' || key === 'isIntersecting') return true;
        if (key === 'intersectionRatio') return 1;
        if (key === 'boundingClientRect' || key === 'intersectionRect') return sizeOf(target);

        const value: unknown = Reflect.get(target, key, target);
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });

  class KeptInViewObserver extends NativeObserver {
    constructor(callback: Callback, options?: unknown) {
      super((entries, observer) => {
        for (const entry of entries) remember(entry);
        callback(entries.map(inView), observer);
      }, options);
    }
  }
  page.IntersectionObserver = KeptInViewObserver;
}
