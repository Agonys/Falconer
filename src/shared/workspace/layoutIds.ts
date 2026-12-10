/** The layouts the picker offers; main checks stored and sent values against this list. */
export const LAYOUT_IDS = ['single', 'columns', 'grid'] as const;

export type LayoutId = (typeof LAYOUT_IDS)[number];

export function isLayoutId(value: unknown): value is LayoutId {
  return LAYOUT_IDS.some((layoutId) => layoutId === value);
}
