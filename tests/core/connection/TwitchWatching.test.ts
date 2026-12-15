import { TWITCH_WATCHING_INTERVAL_MS, TwitchWatching } from '@core/connection/TwitchWatching';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('TwitchWatching', () => {
  let sent: boolean[];
  let watching: TwitchWatching;

  beforeEach(() => {
    vi.useFakeTimers();
    sent = [];
    watching = new TwitchWatching((on) => sent.push(on));
  });

  afterEach(() => vi.useRealTimers());

  it('says on at once, then every minute while playing', () => {
    watching.setPlaying(true);
    expect(sent).toEqual([true]);

    vi.advanceTimersByTime(TWITCH_WATCHING_INTERVAL_MS * 2);
    expect(sent).toEqual([true, true, true]);
  });

  it('says off once it stops, and nothing more', () => {
    watching.setPlaying(true);
    watching.setPlaying(false);
    vi.advanceTimersByTime(TWITCH_WATCHING_INTERVAL_MS * 2);

    expect(sent).toEqual([true, false]);
  });

  it('says nothing for a state it already said', () => {
    watching.setPlaying(false);
    watching.setPlaying(true);
    watching.setPlaying(true);

    expect(sent).toEqual([true]);
  });

  it('sends nothing once stopped with its socket', () => {
    watching.setPlaying(true);
    watching.stop();
    vi.advanceTimersByTime(TWITCH_WATCHING_INTERVAL_MS * 2);

    expect(sent).toEqual([true]);
  });
});
