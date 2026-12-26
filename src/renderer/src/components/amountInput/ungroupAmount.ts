/**
 * What an amount field holds: its digits. With `allowsShorthand` also what stands among them
 * ("1.5kk"), without the separators.
 */
export function ungroupAmount(text: string, allowsShorthand = false): string {
  return text.replace(allowsShorthand ? /[\s_,]/g : /\D/g, '');
}
