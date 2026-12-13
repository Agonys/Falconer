/** A coloured slot: its border and a soft glow inside, as in Multiview. */
export function getLootColorsStyles(markAttribute: string, colorProperty: string): string {
  return `
    .inventory-window .slot[${markAttribute}] {
      border-color: var(${colorProperty}) !important;
      box-shadow:
        inset 0 0 0 1px var(${colorProperty}),
        inset 0 0 8px color-mix(in srgb, var(${colorProperty}) 35%, transparent) !important;
    }
  `;
}
