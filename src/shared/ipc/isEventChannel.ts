import type { EventChannel } from './eventChannels';

/** Every event channel, checked complete by the type: the preload lets only these through. */
const EVENT_CHANNEL_NAMES: Record<EventChannel, true> = {
  'update:state-changed': true,
  'app:update-status-changed': true,
  'game-views:focused': true,
  'game-views:key': true,
  'game-views:character': true,
  'game-views:account': true,
  'game-views:portrait': true,
  'game-views:own-status': true,
  'twitch-player:state-changed': true,
  'game-views:hunt-list': true,
  'game-views:hunt-favorites': true,
  'game-views:daily-reward': true,
  'game-views:hunt-entry': true,
  'game-views:prey': true,
  'game-views:action-bar': true,
  'game-views:cooldowns': true,
  'game-views:social': true,
  'game-views:guild': true,
  'game-views:character-sheet': true,
  'game-views:loot-setup': true,
  'game-views:loot-hunts': true,
  'game-views:cyclopedia': true,
  'game-views:map-terrain': true,
  'game-views:map-creatures': true,
  'overlay:state-changed': true,
  'shell:loot-colors-changed': true,
  'shell:show-frame-rate-changed': true,
  'shell:settings-closed': true,
  'drops:changed': true,
  'shell:panes-swapped': true,
  'shell:play-sound': true,
};

export function isEventChannel(name: string): name is EventChannel {
  return Object.hasOwn(EVENT_CHANNEL_NAMES, name);
}
