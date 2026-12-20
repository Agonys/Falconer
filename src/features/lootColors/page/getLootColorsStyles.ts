import { getLootColorShadow } from '@shared/lootColors/getLootColorShadow';

/** A coloured slot: its border and a soft glow inside, as in Multiview. */
export function getLootColorsStyles(markAttribute: string, colorProperty: string): string {
  return `
    .inventory-window .slot[${markAttribute}] {
      border-color: var(${colorProperty}) !important;
      box-shadow: ${getLootColorShadow(`var(${colorProperty})`)} !important;
    }
  `;
}
