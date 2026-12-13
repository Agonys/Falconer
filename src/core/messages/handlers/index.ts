import type { MessageHandler } from '@core/messages/defineHandler';
import { creatureAppear } from './creatureAppear';
import { huntCatalog } from './huntCatalog';
import { instanceEnter } from './instanceEnter';
import { partyUpdate } from './partyUpdate';
import { playerStats } from './playerStats';
import { playerVitals } from './playerVitals';
import { systemMessage } from './systemMessage';
import { welcome } from './welcome';

/** Every handler a session runs. A new one goes here too. */
export const MESSAGE_HANDLERS: readonly MessageHandler[] = [
  welcome,
  creatureAppear,
  playerStats,
  playerVitals,
  partyUpdate,
  instanceEnter,
  huntCatalog,
  systemMessage,
];
