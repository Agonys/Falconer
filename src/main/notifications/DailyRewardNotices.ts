import { clockTime } from '@shared/time/clockTime';
import type { AppNotification } from './AppNotification';

export const DAILY_REWARD_TITLE = 'Daily reward';
/** The server's daily reset, 4 AM CEST. */
const RESET_UTC_HOUR = 2;
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

/** The server's day, by its number: it changes at the reset. */
function rewardDay(now: number): number {
  return Math.floor((now - RESET_UTC_HOUR * HOUR_MS) / DAY_MS);
}

/**
 * The game sends the offer again on every entry until it is claimed (each reconnect, each switch
 * of mode): each character is told of once a day, per run of the app.
 */
export class DailyRewardNotices {
  private readonly toldOn = new Map<string, number>();

  constructor(
    private readonly show: (notification: AppNotification) => void,
    /** Settings → Notifications: whether it is on. */
    private readonly isOn: () => boolean,
  ) {}

  add(slotId: string, characterName: string): void {
    const day = rewardDay(Date.now());
    if (this.toldOn.get(characterName) === day || !this.isOn()) return;

    this.toldOn.set(characterName, day);
    this.show({
      title: DAILY_REWARD_TITLE,
      body: `${characterName} can claim a training weapon\n${clockTime(new Date())}`,
      slotId,
      eventId: 'dailyReward',
    });
  }
}
