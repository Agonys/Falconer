import { ownConnections } from '@renderer/stores/ownConnections.svelte';
import { twitchPlayers } from '@renderer/stores/twitchPlayers.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import type { Character } from '@renderer/types/character';

/** Minimal mode's Twitch player, off screen while the character is in the game; null otherwise. */
export function readTwitchPlayer(character: Character) {
  const slotId = workspace.slots.find((slot) => slot.character?.id === character.id)?.id;
  const status = slotId ? ownConnections.statuses[slotId] : undefined;
  if (!slotId || character.mode !== 'minimal' || status?.state !== 'in-game') return null;

  const isOn = !status.isTwitchClosed;
  const isPlaying = twitchPlayers.isPlaying(slotId);
  const onText = isPlaying ? 'live, stamina bonus on' : 'starting the stream…';

  return {
    slotId,
    isOn,
    isPlaying,
    text: isOn ? onText : `off: no Twitch stamina bonus for ${character.name}`,
  };
}
