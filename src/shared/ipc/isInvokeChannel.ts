import type { InvokeChannel } from './invokeChannels';

/** Every invoke channel, checked complete by the type: the preload lets only these through. */
const INVOKE_CHANNEL_NAMES: Record<InvokeChannel, true> = {
  'app:ping': true,
  'workspace:load': true,
  'workspace:save': true,
  'game-views:place': true,
  'game-views:focus': true,
  'game-views:reload': true,
  'game-views:map': true,
  'game-views:hunts': true,
  'game-views:character-sheet-view': true,
  'game-views:prey-view': true,
  'game-views:prey-pick': true,
  'game-views:prey-reroll': true,
  'game-views:cyclopedia': true,
  'game-views:own-connect': true,
  'game-views:own-hand-back': true,
  'game-views:own-statuses': true,
  'game-views:own-twitch': true,
  'game-views:twitch-open': true,
  'game-views:twitch-broadcast': true,
  'twitch-player:states': true,
  'library:item-names': true,
  'shell:set-overlay': true,
  'overlay:state': true,
  'overlay:close-settings': true,
  'overlay:swap-panes': true,
  'overlay:settings': true,
  'overlay:restart-settings': true,
  'overlay:restart': true,
  'overlay:save-settings': true,
  'overlay:answer-exit': true,
  'overlay:choose-sound': true,
  'overlay:read-sound': true,
  'overlay:test-notification': true,
  'overlay:open-recordings': true,
  'overlay:record-trace': true,
  'app:update-status': true,
  'app:restart-to-update': true,
  'update:state': true,
  'update:later': true,
  'update:install': true,
};

export function isInvokeChannel(name: string): name is InvokeChannel {
  return Object.hasOwn(INVOKE_CHANNEL_NAMES, name);
}
