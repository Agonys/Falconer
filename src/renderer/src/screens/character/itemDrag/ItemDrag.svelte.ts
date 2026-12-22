import type { ItemPlace } from '@shared/views/ItemClick';
import { readPlace } from './cellPlace';

/** A press that moves less is a click. */
const DRAG_START_PX = 5;

interface Point {
  x: number;
  y: number;
}

function findPlace(root: HTMLElement, element: Element | null): ItemPlace | null {
  const cell = element?.closest<HTMLElement>('[data-item-place]');

  // Another character's items may be beside these.
  return cell && root.contains(cell) ? readPlace(cell.dataset.itemPlace) : null;
}

/**
 * One item held with the mouse, from press to release. By pointer events and not the browser's own
 * drag: during that one the system keeps the keyboard, and Ctrl isn't told on Wayland.
 */
export class ItemDrag {
  /** Where the held item was taken; null: nothing is held. */
  from = $state.raw<ItemPlace | null>(null);
  /** The pointer, in the window. */
  point = $state.raw<Point>({ x: 0, y: 0 });
  /** The cell under the pointer. */
  over = $state.raw<ItemPlace | null>(null);

  private pressed: { place: ItemPlace; at: Point } | null = null;

  press(event: PointerEvent & { currentTarget: HTMLElement }): void {
    this.cancel();
    if (event.button !== 0 || event.pointerType === 'touch') return;

    const place = findPlace(event.currentTarget, event.target as Element);
    if (place) this.pressed = { place, at: { x: event.clientX, y: event.clientY } };
  }

  /** `canTake`: there is an item to hold at that place. */
  move(
    event: PointerEvent & { currentTarget: HTMLElement },
    canTake: (place: ItemPlace) => boolean,
  ): void {
    if (!this.pressed) return;
    // Let go where we weren't told.
    if ((event.buttons & 1) === 0) {
      this.cancel();
      return;
    }

    const { place, at } = this.pressed;
    const root = event.currentTarget;
    if (!this.from) {
      if (Math.hypot(event.clientX - at.x, event.clientY - at.y) < DRAG_START_PX) return;
      if (!canTake(place)) {
        this.cancel();
        return;
      }

      root.setPointerCapture(event.pointerId);
      this.from = place;
    }
    this.track(root, event);
  }

  /** Where the item was let go; null when nothing was held or it is over no cell. */
  release(event: PointerEvent & { currentTarget: HTMLElement }): ItemPlace | null {
    if (this.from) this.track(event.currentTarget, event);
    const place = this.from && this.over;
    this.cancel();

    return place;
  }

  cancel(): void {
    this.pressed = null;
    this.from = null;
    this.over = null;
  }

  private track(root: HTMLElement, { clientX: x, clientY: y }: PointerEvent): void {
    this.point = { x, y };
    this.over = findPlace(root, document.elementFromPoint(x, y));
  }
}
