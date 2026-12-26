import { closeOnBackdropClick } from '@renderer/components/closeOnBackdropClick';
import { describe, expect, it, vi } from 'vitest';

type Type = 'pointerdown' | 'pointerup' | 'click';

const BOX = { left: 100, right: 200, top: 100, bottom: 200 };
const OUTSIDE = { clientX: 10, clientY: 10 };
const INSIDE = { clientX: 150, clientY: 150 };

function attach(tagName: 'DIALOG' | 'DIV') {
  const listeners = new Map<string, (event: unknown) => void>();
  const element = {
    tagName,
    getBoundingClientRect: () => BOX,
    addEventListener: (type: string, listener: (event: unknown) => void) =>
      listeners.set(type, listener),
    removeEventListener: (type: string) => listeners.delete(type),
  };
  const close = vi.fn();
  closeOnBackdropClick(close)(element as unknown as HTMLElement);

  const fire = (type: Type, at: object, target: object = element): void =>
    listeners.get(type)?.({ target, ...at });

  return { fire, close };
}

describe('closeOnBackdropClick', () => {
  it('closes on a press and release on the dark area', () => {
    const { fire, close } = attach('DIV');
    fire('pointerdown', OUTSIDE);
    fire('pointerup', OUTSIDE);
    fire('click', OUTSIDE);

    expect(close).toHaveBeenCalledOnce();
  });

  it.each([
    ['started inside', 'child', 'backdrop'],
    ['ended inside', 'backdrop', 'child'],
  ])('keeps the window open for a drag that %s', (_case, from, to) => {
    const { fire, close } = attach('DIV');
    const child = {};
    fire('pointerdown', INSIDE, from === 'child' ? child : undefined);
    fire('pointerup', OUTSIDE, to === 'child' ? child : undefined);
    // The browser gives the click to what holds both ends: the backdrop.
    fire('click', OUTSIDE);

    expect(close).not.toHaveBeenCalled();
  });

  it("tells a dialog's own padding from its backdrop, which share a target", () => {
    const { fire, close } = attach('DIALOG');
    fire('pointerdown', INSIDE);
    fire('click', INSIDE);
    expect(close).not.toHaveBeenCalled();

    fire('pointerdown', OUTSIDE);
    fire('click', OUTSIDE);
    expect(close).toHaveBeenCalledOnce();
  });
});
