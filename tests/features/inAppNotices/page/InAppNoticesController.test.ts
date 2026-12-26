import { InAppNoticesController } from '@features/inAppNotices/page';
import { PageZoom } from '@page/PageZoom';
import type { PageNotice } from '@shared/notifications/inAppNotifications';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

class FakeElement {
  children: FakeElement[] = [];
  className = '';
  textContent = '';
  id = '';
  isConnected = false;
  style: Record<string, string> = {};
  shadowRoot: FakeElement | null = null;
  private readonly listeners = new Map<string, () => void>();

  setAttribute(): void {}

  attachShadow(): void {
    this.shadowRoot = new FakeElement();
  }

  addEventListener(type: string, listener: () => void): void {
    this.listeners.set(type, listener);
  }

  append(...children: FakeElement[]): void {
    for (const child of children) child.isConnected = true;
    this.children.push(...children);
  }

  replaceChildren(...children: FakeElement[]): void {
    this.children = children;
  }

  remove(): void {
    this.isConnected = false;
  }

  click(): void {
    this.listeners.get('click')?.();
  }

  get allText(): string {
    return [this.textContent, ...this.children.map((child) => child.allText)].join(' ').trim();
  }
}

const notice: PageNotice = {
  id: 7,
  title: 'Level up',
  characterName: 'Test',
  time: '12:30',
  text: 'Advanced to level 413.',
};

describe('InAppNoticesController', () => {
  let root: FakeElement;
  let zoom: PageZoom;
  let dismiss: ReturnType<typeof vi.fn<(id: number) => void>>;
  let controller: InAppNoticesController;

  beforeEach(() => {
    root = new FakeElement();
    zoom = new PageZoom();
    dismiss = vi.fn<(id: number) => void>();
    vi.stubGlobal('document', {
      documentElement: root,
      createElement: () => new FakeElement(),
    });
    controller = new InAppNoticesController(zoom, dismiss);
    controller.init();
  });

  afterEach(() => vi.unstubAllGlobals());

  const cards = () => root.children[0].shadowRoot?.children.slice(1) ?? [];

  it('draws the cards it is given, and one click tells the window which', () => {
    controller.show([notice]);

    expect(cards()).toHaveLength(1);
    expect(cards()[0].allText).toContain('Advanced to level 413.');
    cards()[0].click();
    expect(dismiss).toHaveBeenCalledExactlyOnceWith(7);
  });

  it('keeps the size of the window cards in a zoomed out page', () => {
    controller.show([notice]);
    zoom.apply(0.5);

    expect(root.children[0].style.zoom).toBe('2');
  });

  it('takes its host off the page once no card is left', () => {
    controller.show([notice]);
    controller.show([]);

    expect(root.children[0].isConnected).toBe(false);
  });
});
