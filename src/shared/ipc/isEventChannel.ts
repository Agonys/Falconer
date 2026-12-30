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
  'game-views:own-view': true,
  'game-views:loot-setup': true,
  'game-views:loot-hunts': true,
  'game-views:cyclopedia': true,
  'game-views:item-values': true,
  'game-views:map-terrain': true,
  'game-views:map-creatures': true,
  'overlay:state-changed': true,
  'shell:loot-colors-changed': true,
  'shell:key-bindings-changed': true,
  'shell:show-frame-rate-changed': true,
  'shell:modal-changed': true,
  'shell:settings-closed': true,
  'shell:changelog-closed': true,
  'drops:changed': true,
  'shell:panes-swapped': true,
  'shell:play-sound': true,
  'shell:in-app-notification': true,
  'game-views:notice-dismissed': true,
};

export function isEventChannel(name: string): name is EventChannel {
  return Object.hasOwn(EVENT_CHANNEL_NAMES, name);
}
