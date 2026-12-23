import { type GuildPrompt, isPromptReady } from '@renderer/screens/guild/guildPrompt';
import { askDepositItem } from '@renderer/screens/guild/offerings/offeringPrompts';
import { describe, expect, it } from 'vitest';

const DISBAND: GuildPrompt = {
  title: 'Disband guild',
  hint: '',
  confirmLabel: 'Disband guild',
  field: { label: 'Guild name', required: 'Test Guild', maxLength: 10 },
  toAction: () => ({ type: 'disband' }),
};

describe('what a guild question lets through', () => {
  it('takes an amount up to what is held', () => {
    const deposit = askDepositItem({ itemId: 1, name: 'red leaf', owned: 1200 });

    expect(isPromptReady(deposit, '1,200')).toBe(true);
    expect(isPromptReady(deposit, '1201')).toBe(false);
    expect(isPromptReady(deposit, '0')).toBe(false);
    expect(isPromptReady(deposit, '')).toBe(false);
  });

  it('disbands only with the guild’s name typed', () => {
    expect(isPromptReady(DISBAND, 'Test Guild')).toBe(true);
    expect(isPromptReady(DISBAND, 'test guild')).toBe(false);
  });

  it('asks nothing more without a field', () => {
    expect(isPromptReady({ ...DISBAND, field: undefined }, '')).toBe(true);
  });
});
