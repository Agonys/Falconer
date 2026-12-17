/**
 * Run in the Twitch player page's own world (`executeJavaScript`; the preload's isolated world
 * doesn't see React's fields): finds Twitch's player, the `mediaPlayerInstance` prop of one of
 * the page's React components, and sets its lowest quality (`getQualities()` goes from best to
 * worst: 720p30 … 160p30). Gives the quality it plays now, or null when the player isn't found.
 * Tried 2026-12-15: 1280×720 became 284×160 and kept playing.
 */
export const LOWEST_TWITCH_QUALITY = `(() => {
  const findPlayer = () => {
    for (const element of document.querySelectorAll('video, div')) {
      const key = Object.keys(element).find((name) => name.startsWith('__reactFiber'));
      for (let fiber = key && element[key], depth = 0; fiber && depth < 40; fiber = fiber.return, depth++) {
        const player = fiber.memoizedProps && fiber.memoizedProps.mediaPlayerInstance;
        if (player && typeof player.setQuality === 'function' && typeof player.getQualities === 'function')
          return player;
      }
    }
    return null;
  };
  const player = findPlayer();
  if (!player) return null;

  const lowest = player.getQualities().at(-1);
  if (!lowest) return null;

  const current = player.getQuality();
  if (!current || current.group !== lowest.group) player.setQuality(lowest);
  return lowest.group;
})()`;
