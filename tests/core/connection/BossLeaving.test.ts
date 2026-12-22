import { BossLeaving } from '@core/connection/BossLeaving';
import { describe, expect, it } from 'vitest';

const enter = (scenarioId: string) => ({ type: 'instance-enter', scenarioId });
const victory = { type: 'daily-boss-victory', bossId: 'jaul', closesInMs: 180_000 };

describe('BossLeaving', () => {
  it('leaves once when the boss is beaten', () => {
    const leaving = new BossLeaving();
    leaving.receive(enter('boss-jaul'));

    expect(leaving.receive(victory)).toEqual({ type: 'leave-hunt' });
    expect(leaving.receive(victory)).toBeNull();
  });

  it('leaves again after the next fight', () => {
    const leaving = new BossLeaving();
    leaving.receive(enter('boss-jaul'));
    leaving.receive(victory);
    leaving.receive(enter('boss-facelessBane'));

    expect(leaving.receive(victory)).toEqual({ type: 'leave-hunt' });
  });

  it('stays when the server moves the character itself', () => {
    const leaving = new BossLeaving();
    leaving.receive(enter('boss-jaul'));

    expect(leaving.receive({ ...victory, continuesTo: 'Faceless Bane' })).toBeNull();
    expect(leaving.receive({ ...victory, continuesTo: null })).toBeNull();
  });

  it('sends nothing outside a boss room, or when the fight only ends', () => {
    const leaving = new BossLeaving();
    expect(leaving.receive(victory)).toBeNull();

    leaving.receive(enter('boss-jaul'));
    expect(leaving.receive({ type: 'daily-boss-fight', fight: null })).toBeNull();
    leaving.receive(enter('main-city'));
    expect(leaving.receive(victory)).toBeNull();
  });
});
