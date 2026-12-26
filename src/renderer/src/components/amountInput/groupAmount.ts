/** A run of digits that isn't a decimal part: "1.5000k" keeps its 5000. */
const WHOLE_NUMBER_PATTERN = /(?<![.\d])\d+/g;

/** "1999999" → "1,999,999", also with something around it: "1500k" → "1,500k". */
export function groupAmount(plain: string): string {
  return plain.replace(WHOLE_NUMBER_PATTERN, (digits) => digits.replace(/\B(?=(\d{3})+$)/g, ','));
}
