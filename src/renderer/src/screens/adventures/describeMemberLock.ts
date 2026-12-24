const LOCKS: Record<string, string> = {
  level: 'Level too low',
  kills: 'Missing kills',
  bosses: 'Missing bosses',
  key: 'No key',
  stamina: 'No stamina',
  closed: 'Door closed',
};

/** What stands beside a member the Start would be refused for. */
export function describeMemberLock(reason: string): string {
  return LOCKS[reason] ?? 'Cannot enter';
}
