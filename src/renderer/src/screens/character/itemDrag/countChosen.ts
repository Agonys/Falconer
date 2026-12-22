/** How many of a stack the player wants moved: a number, or all of it however many that is. */
export type AmountChoice = number | 'all';

/** What goes of a stack that holds `available` by now: never more than there is. */
export function countChosen(choice: AmountChoice, available: number): number {
  return choice === 'all' ? available : Math.min(choice, available);
}

/** The most there is means all of it, also once there is more. */
export function toChoice(count: number, available: number): AmountChoice {
  return count >= available ? 'all' : Math.max(1, count);
}
