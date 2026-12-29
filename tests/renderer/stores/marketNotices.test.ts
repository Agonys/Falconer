import { MarketNotices } from '@renderer/stores/marketNotices.svelte';
import { ownViews } from '@renderer/stores/ownViews.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import { IN_APP_NOTICE_MS } from '@shared/notifications/inAppNotifications';
import type { MarketResult, MarketView } from '@shared/views/Market';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Told = (told: { slotId: string; name: 'market'; view: MarketView | null }) => void;

let tell: Told = () => {};
vi.stubGlobal('window', {
  falconer: {
    subscribe: (_channel: string, listener: Told) => {
      tell = listener;

      return () => {};
    },
  },
});
ownViews.follow();

const slotId = workspace.paneSlotIds[0];

function answer(seq: number, change: Partial<MarketResult> = {}): MarketResult {
  return { seq, action: 'accept', isDone: true, message: 'Bought.', ...change };
}

function show(result: MarketResult | null): void {
  tell({ slotId, name: 'market', view: { result } as MarketView });
}

describe('MarketNotices', () => {
  let notices: MarketNotices;
  let stop: () => void;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(workspace, 'getSlot').mockReturnValue({
      id: slotId,
      character: { name: 'Test' },
    } as ReturnType<typeof workspace.getSlot>);
    notices = new MarketNotices();
    stop = notices.follow();
  });

  afterEach(() => {
    stop();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  afterAll(() => vi.unstubAllGlobals());

  const messages = (): string[] => notices.shownIn(slotId).map(({ message }) => message);

  it('raises one card per answer to an accept, done or refused', () => {
    show(null);
    show(answer(1));
    show(answer(1));
    show(answer(2, { isDone: false, message: 'Not enough gold.' }));

    expect(messages()).toEqual(['Not enough gold.', 'Bought.']);
    expect(notices.shownIn(slotId)[0]).toMatchObject({ isDone: false, characterName: 'Test' });
  });

  it('says nothing of an answer already there when the window loaded', () => {
    show(answer(4));

    expect(messages()).toEqual([]);
  });

  it('raises none for a new offer', () => {
    show(null);
    show(answer(1, { action: 'create' }));

    expect(messages()).toEqual([]);
  });

  it('counts a new session from the start again', () => {
    show(null);
    show(answer(1));
    tell({ slotId, name: 'market', view: null });
    show(answer(1, { message: 'Sold.' }));

    expect(messages()).toEqual(['Sold.', 'Bought.']);
  });

  it('takes a card away after its time or on dismissal', () => {
    show(null);
    show(answer(1));
    show(answer(2));
    notices.dismiss(notices.shownIn(slotId)[0].id);
    expect(messages()).toHaveLength(1);

    vi.advanceTimersByTime(IN_APP_NOTICE_MS);
    expect(messages()).toHaveLength(0);
  });
});
