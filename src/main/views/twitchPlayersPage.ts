import { SLOT_IDS } from '@shared/workspace/tileOrder';

/** One player's size: Twitch's embed doesn't autoplay below 400×300 CSS pixels. */
export const PLAYER_SIZE = { width: 640, height: 360 };
/** Two by two: every player has to be in view, or Twitch pauses it. */
const COLUMNS = 2;
/** The page's size: room for a player per slot. */
export const PAGE_SIZE = {
  width: PLAYER_SIZE.width * COLUMNS,
  height: PLAYER_SIZE.height * Math.ceil(SLOT_IDS.length / COLUMNS),
};

/** Where the slot's player sits in the page, or null for an unknown slot. */
export function spotOf(slotId: string): { x: number; y: number } | null {
  const index = SLOT_IDS.indexOf(slotId as (typeof SLOT_IDS)[number]);
  if (index < 0) return null;

  return {
    x: (index % COLUMNS) * PLAYER_SIZE.width,
    y: Math.floor(index / COLUMNS) * PLAYER_SIZE.height,
  };
}

/**
 * The page that holds the players: empty, with `addPlayer` and `removePlayer` for main to call.
 * Each player is a frame of Twitch's embed named after its slot, as the game page embeds it.
 */
export function twitchPlayersPageHtml(playerUrl: string): string {
  const { width, height } = PLAYER_SIZE;

  return `<!doctype html>
<html>
<head><meta charset="utf-8"><title>Twitch players</title></head>
<body style="margin:0;background:#000;overflow:hidden">
<script>
  const PLAYER_URL = ${JSON.stringify(playerUrl)};
  window.removePlayer = (name) => {
    for (const frame of document.querySelectorAll('iframe')) if (frame.name === name) frame.remove();
  };
  window.addPlayer = (name, x, y) => {
    window.removePlayer(name);
    const frame = document.createElement('iframe');
    frame.name = name;
    frame.src = PLAYER_URL;
    frame.allow = 'autoplay';
    frame.style.cssText =
      'position:absolute;border:0;left:' + x + 'px;top:' + y + 'px;width:${width}px;height:${height}px';
    document.body.append(frame);
  };
</script>
</body>
</html>`;
}
