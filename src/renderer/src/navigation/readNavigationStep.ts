/** The mouse's side buttons, as `MouseEvent.button` numbers them. */
const BUTTON_STEPS: Record<number, -1 | 1> = { 3: -1, 4: 1 };

const KEY_STEPS: Record<string, -1 | 1> = { ArrowLeft: -1, ArrowRight: 1 };

export function readButtonStep(event: { button: number }): -1 | 1 | null {
  return BUTTON_STEPS[event.button] ?? null;
}

/** Alt+Left and Alt+Right, as in a browser. */
export function readKeyStep(event: {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
}): -1 | 1 | null {
  if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return null;

  return KEY_STEPS[event.key] ?? null;
}
