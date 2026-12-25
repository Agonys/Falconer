import { SlotSummaries } from '@main/views/SlotSummaries';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import { describe, expect, it, vi } from 'vitest';

const named = (name: string) => ({ name }) as InGameCharacter;

function setUp() {
  const events = { onAccount: vi.fn(), onCharacter: vi.fn(), onPortrait: vi.fn() };

  return { summaries: new SlotSummaries(events), events };
}

describe('SlotSummaries', () => {
  it("replays each slot's account, character (ours first) and portrait", () => {
    const { summaries, events } = setUp();
    const account = { lastPlayedName: 'Ana', characterNames: ['Ana'] };
    summaries.setAccount('1', account);
    summaries.setPageCharacter('1', named('Page'));
    summaries.setOwnCharacter('1', named('Ana'));
    summaries.setPortrait('1', 'data:ana');
    vi.clearAllMocks();

    summaries.replay();

    expect(events.onAccount).toHaveBeenCalledWith('1', account);
    expect(events.onCharacter).toHaveBeenCalledWith('1', named('Ana'));
    expect(events.onPortrait).toHaveBeenCalledWith('1', 'data:ana');
  });

  it('drops the portrait once someone else is in the slot', () => {
    const { summaries, events } = setUp();
    summaries.setPageCharacter('1', named('Ana'));
    summaries.setPortrait('1', 'data:ana');
    summaries.setPageCharacter('1', named('Bia'));
    vi.clearAllMocks();

    summaries.replay();

    expect(events.onPortrait).not.toHaveBeenCalled();
  });
});
