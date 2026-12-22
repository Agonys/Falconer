import { describeLoading } from '@renderer/screens/loading/describeLoading';
import type { OwnConnectionState, OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';
import { describe, expect, it } from 'vitest';

function status(
  state: OwnConnectionState,
  rest: Partial<OwnConnectionStatus> = {},
): OwnConnectionStatus {
  return {
    characterName: 'Tester',
    slotId: 'slot-1',
    state,
    latencyMs: null,
    pongs: 0,
    detail: null,
    closedBy: null,
    needsSite: false,
    needsPage: true,
    isMinimal: true,
    isWatchingTwitch: false,
    isTwitchClosed: false,
    since: 0,
    ...rest,
  };
}

describe('describeLoading', () => {
  it('names each step on the way in', () => {
    const states = ['finding', 'ticket', 'connecting', 'authenticating', 'in-game'] as const;
    const steps = states.map((state) => describeLoading(status(state), 'the map'));

    expect(steps.map((step) => step.text)).toEqual([
      'Finding the character in this account…',
      'Retrieving a ticket…',
      'Connecting to the game…',
      'Authenticating…',
      'Loading the map…',
    ]);
    expect(steps.every((step) => step.isWaiting)).toBe(true);
  });

  it('stops waiting once failed, with the reason', () => {
    const step = describeLoading(status('failed', { detail: 'no ticket: HTTP 401' }), 'x');

    expect(step).toEqual({
      text: "Couldn't connect",
      isWaiting: false,
      detail: 'no ticket: HTTP 401',
    });
  });

  it('says who closed it', () => {
    const textOf = (closedBy: OwnConnectionStatus['closedBy']): string =>
      describeLoading(status('closed', { closedBy }), 'x').text;

    expect(textOf('elsewhere')).toBe('Played elsewhere');
    expect(textOf('game-page')).toBe('Back in the game page');
    expect(textOf('server')).toBe('Disconnected');
  });

  it('does not wait without a connection', () => {
    expect(describeLoading(undefined, 'x')).toEqual({
      text: 'Not connected',
      isWaiting: false,
      detail: null,
    });
  });
});
