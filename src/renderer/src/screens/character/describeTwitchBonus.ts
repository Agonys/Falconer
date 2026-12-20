/** The game's three viewer bonuses, with what its status bar says each gives. */
const TWITCH_BONUSES: Record<string, string> = {
  'twitch-stamina': 'Viewer: stamina ×1.5',
  'twitch-loot': 'Broadcast: +20% loot',
  'twitch-follow': 'Follower: +10% loot',
};

/** A bonus we don't know yet is shown under the game's id. */
export function describeTwitchBonus(id: string): string {
  return TWITCH_BONUSES[id] ?? id;
}
