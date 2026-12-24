/** A stage takes twice the kills of the one before: all up to stage n take `first × (2ⁿ − 1)`. */
export function killsThrough(stage: number, killsRequired: number): number {
  return killsRequired * (2 ** stage - 1);
}
