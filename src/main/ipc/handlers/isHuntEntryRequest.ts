import type { HuntAction, HuntChoice, HuntEntryAnswer } from '@shared/views/HuntEntry';

const ANSWERS: Record<HuntEntryAnswer, true> = {
  'accept-party': true,
  'accept-party-and-proposals': true,
  'decline-party': true,
  'accept-transfer': true,
  'decline-transfer': true,
  'accept-hunt': true,
  'decline-hunt': true,
  'accept-costs': true,
  'decline-costs': true,
  'accept-kick': true,
  'decline-kick': true,
  'cancel-hunt': true,
  'dismiss-refusal': true,
};

const ACTIONS: Record<HuntAction, true> = { start: true, change: true, leave: true };

function toRecord(value: unknown): Record<string, unknown> {
  return Object(value) as Record<string, unknown>;
}

export function isHuntActionRequest(
  request: unknown,
): request is HuntChoice & { slotId: string; action: HuntAction } {
  const { slotId, huntId, tier, action } = toRecord(request);

  return (
    typeof slotId === 'string' &&
    typeof huntId === 'string' &&
    Number.isSafeInteger(tier) &&
    (tier as number) >= 0 &&
    typeof action === 'string' &&
    Object.hasOwn(ACTIONS, action)
  );
}

export function isHuntAnswerRequest(
  request: unknown,
): request is { slotId: string; answer: HuntEntryAnswer } {
  const { slotId, answer } = toRecord(request);

  return typeof slotId === 'string' && typeof answer === 'string' && Object.hasOwn(ANSWERS, answer);
}

export function isHuntFavoriteRequest(
  request: unknown,
): request is { slotId: string; huntId: string; isFavorite: boolean } {
  const { slotId, huntId, isFavorite } = toRecord(request);

  return (
    typeof slotId === 'string' && typeof huntId === 'string' && typeof isFavorite === 'boolean'
  );
}
