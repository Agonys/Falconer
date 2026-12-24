/** "21:03": local time, 24 h, as every notification says it. */
export function clockTime(date: Date): string {
  const pad = (value: number): string => String(value).padStart(2, '0');

  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
