/** The mouse's side buttons, as `MouseEvent.button` numbers them. */
const BUTTON_STEPS: Record<number, -1 | 1> = { 3: -1, 4: 1 };

export function readButtonStep(event: { button: number }): -1 | 1 | null {
  return BUTTON_STEPS[event.button] ?? null;
}
