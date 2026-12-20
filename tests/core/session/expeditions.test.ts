import { parseExpeditionFamilies } from '@core/guild/readExpeditionFamilies';
import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { toCharacterSheet } from '@main/game/toCharacterSheet';
import { describe, expect, it } from 'vitest';

function startSession() {
  let listener: (message: GameMessage) => void = () => undefined;
  const session = new GameSession(
    {
      onMessage: (next) => {
        listener = next;

        return () => undefined;
      },
    },
    () => undefined,
  );
  const send = (message: GameMessage) => listener(message);
  send({ type: 'welcome', playerId: 7 });

  return { session, send };
}

const ENTRY = {
  objectiveId: 'kill:trolls',
  familyId: 'trolls',
  label: 'Trolls',
  tier: 1,
  quota: 1200,
  progress: 300,
  milestonesPaid: 1,
};
const EXPEDITIONS = { periodKey: '2026-01-01', endsAtMs: 5000, entries: [ENTRY] };
const FAMILIES = { trolls: ['troll', 'frostTroll'] };

describe('the guild’s expeditions', () => {
  it('are there only for a character in a guild', () => {
    const { session, send } = startSession();
    send({ type: 'guild-expeditions', expeditions: EXPEDITIONS });
    expect(session.snapshot.guild).toBeNull();

    send({ type: 'guild-info', guild: { expeditions: EXPEDITIONS } });
    send({
      type: 'guild-expeditions',
      expeditions: { ...EXPEDITIONS, entries: [{ ...ENTRY, progress: 400 }] },
    });
    expect(session.snapshot.guild?.expeditions?.assignments).toMatchObject([{ progress: 400 }]);

    send({ type: 'guild-info', guild: null });
    expect(session.snapshot.guild).toBeNull();
  });

  it('reach the window with their monsters, drawn when the game showed them', () => {
    const { session, send } = startSession();
    send({ type: 'guild-info', guild: { expeditions: EXPEDITIONS } });
    send({
      type: 'creature-appear',
      creature: { id: 9, kind: 'monster', name: 'Troll', outfitId: 15 },
    });

    const sheet = toCharacterSheet(
      { ...session.snapshot, outfit: { outfitId: 1, colors: null, addons: 0, mountId: null } },
      null,
      FAMILIES,
    );

    expect(sheet?.expeditions).toMatchObject({
      endsAt: 5000,
      assignments: [
        {
          label: 'Trolls',
          monsters: [
            { name: 'Troll', look: { outfitId: 15 } },
            { name: 'Frost Troll', look: null },
          ],
        },
      ],
    });
  });
});

describe('the families in the site’s script', () => {
  it('reads each one’s species, without the dormant ones', () => {
    const source =
      'x=[{id:"trolls",label:"Trolls",tier:1,species:["troll","frostTroll"]},' +
      '{id:"giants",label:"Giants",tier:2,species:["cyclops"],dormant:["ogreBrute"]}]';

    expect(parseExpeditionFamilies(source)).toEqual({
      trolls: ['troll', 'frostTroll'],
      giants: ['cyclops'],
    });
  });
});
