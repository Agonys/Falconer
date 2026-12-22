import { canPageDoBetter, isSiteCheckAnswer, isTicketBusy } from '@main/game/ticketAnswers';
import { describe, expect, it } from 'vitest';

describe('isTicketBusy', () => {
  it('knows the session still being saved', () => {
    const body = { error: 'Your last session is still being saved, one moment.' };

    expect(isTicketBusy({ status: 409, body })).toBe(true);
  });

  it.each([
    { case: 'a ticket', answer: { status: 200, body: { ticket: 'x' } } },
    { case: 'another refusal', answer: { status: 403, body: { error: 'forbidden' } } },
    { case: 'no body', answer: { status: 500, body: null } },
  ])('is false for $case', ({ answer }) => {
    expect(isTicketBusy(answer)).toBe(false);
  });
});

describe('isSiteCheckAnswer', () => {
  it('knows the Turnstile demand by its flag or its words', () => {
    expect(isSiteCheckAnswer({ status: 403, body: { challengeRequired: true } })).toBe(true);
    expect(isSiteCheckAnswer({ status: 403, body: { error: 'turnstile failed' } })).toBe(true);
  });

  it('is false for a ticket or another refusal', () => {
    expect(isSiteCheckAnswer({ status: 200, body: { ticket: 'x' } })).toBe(false);
    expect(isSiteCheckAnswer({ status: 409, body: { error: 'still being saved' } })).toBe(false);
  });
});

describe('canPageDoBetter', () => {
  it('sends a refusal to the page', () => {
    expect(canPageDoBetter({ status: 403, body: null })).toBe(true);
    expect(canPageDoBetter({ status: 401, body: { error: 'unauthorized' } })).toBe(true);
    expect(canPageDoBetter({ status: 429, body: { challengeRequired: true } })).toBe(true);
  });

  it('keeps what the page would only be told again', () => {
    expect(canPageDoBetter({ status: 429, body: { error: 'too many requests' } })).toBe(false);
    expect(canPageDoBetter({ status: 409, body: { error: 'still being saved' } })).toBe(false);
  });
});
