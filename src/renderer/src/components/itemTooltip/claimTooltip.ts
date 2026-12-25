/** Puts away the item tooltip shown now. */
let hideShown: (() => void) | null = null;

/** One item tooltip at a time: the one about to show takes the place of the one shown. */
export function claimTooltip(hide: () => void): void {
  if (hideShown !== hide) hideShown?.();
  hideShown = hide;
}
