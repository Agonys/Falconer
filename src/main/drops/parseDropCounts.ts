import { isFiniteNumber, isRecord } from '@core/utils/validators';
import type { DropCounts } from './DropData';

/** The file's counts; null if any of it isn't counts, so none is silently lost. */
export function parseDropCounts(stored: unknown): DropCounts | null {
  if (!isRecord(stored)) return null;

  const isReadable = Object.values(stored).every(
    (items) =>
      isRecord(items) &&
      Object.entries(items).every(
        ([itemId, count]) => Number.isInteger(Number(itemId)) && isFiniteNumber(count),
      ),
  );

  return isReadable ? (stored as DropCounts) : null;
}
