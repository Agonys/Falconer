import type { DailyBossEntry } from '@shared/views/DailyBosses';

type StartChange = NonNullable<NonNullable<DailyBossEntry['startCall']>['change']>;

/** Why "Everyone is ready" was taken back, in the game's words. */
export function describeStartChange({ kind, name }: StartChange): string {
  if (kind === 'left') return `${name} left the room. It is no longer complete.`;
  if (kind === 'unready') return `${name} is no longer ready. The room is no longer complete.`;

  return 'The room changed. Check the seats before starting.';
}
