/** The soft glow inside a coloured slot, as in Multiview; takes any CSS colour, a `var()` too. */
export function getLootColorShadow(color: string): string {
  return `inset 0 0 0 1px ${color}, inset 0 0 8px color-mix(in srgb, ${color} 35%, transparent)`;
}
