import type { MessageHandler } from '@core/messages/defineHandler';
import { creatureAppear } from './creatureAppear';
import { playerStats } from './playerStats';
import { welcome } from './welcome';

/** Every handler a session runs. A new one goes here too. */
export const MESSAGE_HANDLERS: readonly MessageHandler[] = [welcome, creatureAppear, playerStats];
