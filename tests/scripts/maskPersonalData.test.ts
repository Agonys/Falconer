import {
  collectPlayerNames,
  createNameMask,
  maskPersonalData,
} from '@scripts/maskPersonalData.mts';
import { describe, expect, it } from 'vitest';

describe('maskPersonalData', () => {
  const names = new Set<string>();
  collectPlayerNames(
    {
      members: [{ name: 'Agonys', vocation: 'paladin' }],
      leaderName: 'Fadi MS',
      creature: { name: 'Lizard Templar', healthPercent: 100 },
    },
    names,
  );
  const maskNames = createNameMask(names);

  it('learns character names, not creature names', () => {
    expect([...names].sort()).toEqual(['Agonys', 'Fadi MS']);
  });

  it('replaces names wherever they are, even inside a text', () => {
    const message = { text: 'Fadi MS looted a bow from Lizard Templar!', who: 'Agonys' };

    expect(maskPersonalData('system-message', message, maskNames)).toEqual({
      text: '<player> looted a bow from Lizard Templar!',
      who: '<player>',
    });
  });

  it('keeps names that are only part of a word', () => {
    expect(maskNames('Agonyshire')).toBe('Agonyshire');
  });

  it('hides chat and guild texts whole', () => {
    expect(maskPersonalData('creature-say', { text: 'hi all' }, maskNames)).toEqual({
      text: '<text, 6 chars>',
    });
    expect(maskPersonalData('guild-info', { guild: { name: 'Spoilers' } }, maskNames)).toEqual({
      guild: { name: '<text, 8 chars>' },
    });
  });

  it('hides account names, as a linked Twitch login', () => {
    const message = { linked: true, login: 'someone325', displayName: 'Someone325' };

    expect(maskPersonalData('twitch-state', message, maskNames)).toEqual({
      linked: true,
      login: '<account>',
      displayName: '<account>',
    });
  });
});
