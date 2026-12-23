import { isFiniteNumber, isRecord } from '@core/utils/validators';

/** A monster's `elements`: percent of each damage it resists; negative ones are weaknesses. */
export function toElements(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};

  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, number] => isFiniteNumber(entry[1])),
  );
}
