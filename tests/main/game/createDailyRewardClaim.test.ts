import { createDailyRewardClaim } from '@main/game/dailyReward/createDailyRewardClaim';
import { CLAIM_WAIT_MS } from '@shared/views/DailyReward';
import { describe, expect, it } from 'vitest';

const OFFER = {
  choices: [{ itemId: 28544, name: 'training rod', recommended: true }],
  claimSentAt: null,
};
const CLAIM = { type: 'claim-daily-reward', itemId: 28544 };

describe('createDailyRewardClaim', () => {
  it('claims only what was offered', () => {
    expect(createDailyRewardClaim(OFFER, 28544, 0)).toEqual(CLAIM);
    expect(createDailyRewardClaim(OFFER, 1, 0)).toBeNull();
    expect(createDailyRewardClaim(null, 28544, 0)).toBeNull();
  });

  it('waits for an answer before it claims again', () => {
    const claimed = { ...OFFER, claimSentAt: 1000 };

    expect(createDailyRewardClaim(claimed, 28544, 1000 + CLAIM_WAIT_MS - 1)).toBeNull();
    expect(createDailyRewardClaim(claimed, 28544, 1000 + CLAIM_WAIT_MS)).toEqual(CLAIM);
  });
});
