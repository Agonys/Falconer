import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import { Logger } from '@main/logging/Logger';
import type { BattleClick } from '@shared/views/Hunting';
import { createBattleSettings } from './createBattleSettings';
import { toHuntingView } from './toHuntingView';

/** The Map's hunting controls: each click is at most one `battle-settings`. */
export class BattleService {
  static readonly buildView = toHuntingView;

  constructor(private readonly slots: PlayingSlots) {}

  /**
   * The server doesn't answer a `battle-settings` with the new settings: once it is sent they
   * are taken as in use, as the game's page does.
   */
  click(slotId: string, click: BattleClick): void {
    const playing = this.slots.playing(slotId);
    const settings = createBattleSettings(playing?.state.battleSettings ?? null, click);
    if (!playing || !settings || !playing.send({ type: 'battle-settings', settings })) {
      Logger.info(`${slotId}: combat settings not sent, they aren't as they were clicked`);

      return;
    }

    const { stance, movement, keepDistance, targetStrategy } = settings;
    playing.state.battleSettings = settings;
    // As a saved set holds them: following one member is kept as following the leader.
    playing.state.battleStance = {
      stance,
      movement,
      keepDistance,
      targetStrategy:
        targetStrategy === 'follow-party-member' ? 'follow-party-leader' : targetStrategy,
    };
    playing.changed();
  }
}
