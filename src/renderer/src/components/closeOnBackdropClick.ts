import type { Attachment } from 'svelte/attachments';

/**
 * Whether the pointer is on the dark area around a window, not on the window or anything in it. A
 * native `<dialog>` is the window itself and its `::backdrop` reports the dialog as the target, so
 * there the point must also be outside its box.
 */
function isOnBackdrop(element: Element, event: MouseEvent): boolean {
  if (event.target !== element) return false;
  if (element.tagName !== 'DIALOG') return true;

  const { left, right, top, bottom } = element.getBoundingClientRect();
  const { clientX: x, clientY: y } = event;

  return x < left || x >= right || y < top || y >= bottom;
}

/**
 * Closes a window on a click in the dark area around it: the `<dialog>`, or the element that darkens
 * what is behind. Pressed and released there; a drag from or into the window (selecting text, an
 * item, a slider) closes nothing.
 */
export function closeOnBackdropClick(close: () => void): Attachment<HTMLElement> {
  return (element) => {
    let hasPressedOnBackdrop = false;
    const press = (event: PointerEvent): void => {
      hasPressedOnBackdrop = isOnBackdrop(element, event);
    };
    const release = (event: PointerEvent): void => {
      hasPressedOnBackdrop &&= isOnBackdrop(element, event);
    };
    const click = (event: MouseEvent): void => {
      if (hasPressedOnBackdrop && isOnBackdrop(element, event)) close();
      hasPressedOnBackdrop = false;
    };

    element.addEventListener('pointerdown', press);
    element.addEventListener('pointerup', release);
    element.addEventListener('click', click);

    return () => {
      element.removeEventListener('pointerdown', press);
      element.removeEventListener('pointerup', release);
      element.removeEventListener('click', click);
    };
  };
}
