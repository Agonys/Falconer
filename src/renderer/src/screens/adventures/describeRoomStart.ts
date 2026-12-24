import type { DailyBossRoomView } from '@shared/views/DailyBosses';
import { describeRoomRefusal } from './describeRoomRefusal';

/** The one boss with an entry curse: without the item, a fight at part of the maximum health. */
const CURSES: Record<string, { item: string; healthPercent: number }> = {
  paleWorm: { item: 'soulforged lantern', healthPercent: 40 },
};

export function describeCurse(bossId: string): { item: string; healthPercent: number } | null {
  return CURSES[bossId] ?? null;
}

/** What the room's main button says and does, as the game's: Start for the host, Ready else. */
export function describeRoomStart(room: DailyBossRoomView): {
  label: string;
  isDisabled: boolean;
  hint: string;
  /** What the host is told before the fight starts, besides the usual. */
  warnings: string[];
} {
  const { youId, hostId, members } = room;
  const prepare = 'Prepare your group for the encounter.';
  if (youId !== hostId) {
    const isReady = members.some((member) => member.characterId === youId && member.isReady);

    return {
      label: isReady ? 'Not ready' : 'Ready',
      isDisabled: false,
      hint: prepare,
      warnings: [],
    };
  }

  const waiting = members.find((member) => !member.isReady);
  const readyCount = members.filter((member) => member.isReady).length;
  const cost =
    members.length === 1
      ? 'You would face him alone. Entering spends your day either way.'
      : 'Entering spends your day, win or lose.';

  return {
    label: waiting ? `Waiting (${readyCount}/${members.length})` : `Start (${members.length})`,
    isDisabled: members.length === 0 || waiting !== undefined,
    hint: waiting ? `Waiting for ${waiting.name}.` : cost,
    warnings: describeWarnings(room),
  };
}

function describeWarnings({ bossId, members }: DailyBossRoomView): string[] {
  const warnings = members.flatMap(({ name, lock }) =>
    lock === null
      ? []
      : [`The Start will be refused: ${describeRoomRefusal({ reason: lock, name })}`],
  );
  const curse = describeCurse(bossId);
  const cursed = members.filter((member) => member.isCursed).map((member) => member.name);
  if (curse && cursed.length > 0)
    warnings.push(
      `Without a ${curse.item} in the backpack or the torch slot: ${cursed.join(', ')}. ` +
        `They fight at ${curse.healthPercent}% of their maximum health.`,
    );

  return warnings;
}
