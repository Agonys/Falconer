import { askReferrals } from '@main/game/social/askReferrals';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@main/logging/Logger', () => ({ Logger: { info: vi.fn(), warn: vi.fn() } }));

const ANSWER = {
  rate: 0.1,
  enabled: true,
  invitedTotal: 3,
  coinsEarned: 12,
  invited: [{ name: 'Made Up', atMs: 1_000 }, { atMs: 2_000 }],
};

function answering(body: unknown, status = 200) {
  return vi.fn(async () => ({ status, body }));
}

describe('askReferrals', () => {
  it('reads the summary and builds the invite link from the name', async () => {
    const callApi = answering(ANSWER);

    expect(await askReferrals(callApi, 'Test Hero')).toEqual({
      link: 'https://huntera.com.br/?r=Test_Hero',
      rate: 0.1,
      isPaying: true,
      invitedTotal: 3,
      coinsEarned: 12,
      invited: [
        { name: 'Made Up', atMs: 1_000 },
        { name: null, atMs: 2_000 },
      ],
    });
    expect(callApi).toHaveBeenCalledExactlyOnceWith('GET', '/api/referrals');
  });

  it('gives nothing for a wrong field, a refusal or a failed call', async () => {
    const wrong = [
      { ...ANSWER, rate: '10%' },
      { ...ANSWER, enabled: undefined },
      { ...ANSWER, invited: [{ name: 5, atMs: 1 }] },
      null,
    ];
    for (const body of wrong) {
      expect(await askReferrals(answering(body), 'Test Hero')).toBeNull();
    }
    expect(await askReferrals(answering(ANSWER, 401), 'Test Hero')).toBeNull();
    const failing = vi.fn(async () => {
      throw new Error('offline');
    });
    expect(await askReferrals(failing, 'Test Hero')).toBeNull();
  });
});
