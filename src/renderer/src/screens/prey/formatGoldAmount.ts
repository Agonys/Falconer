/** As the game writes gold: `13.269.580`. */
export function formatGoldAmount(gold: number): string {
  return String(gold).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
