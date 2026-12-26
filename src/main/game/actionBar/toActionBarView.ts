import type { SessionState } from '@core/session/SessionState';
import type { ActionBarView } from '@shared/views/ActionBar';

/** The skill window's view; the one already sent when nothing it shows changed. */
export function toActionBarView(
  state: SessionState,
  sent: ActionBarView | null,
): ActionBarView | null {
  const { actionBar, actionBarSets: sets } = state;
  if (!actionBar) return sent;

  const player = {
    vocation: state.player.vocation,
    level: state.player.level,
    magicLevel: state.attributes?.skills.find(({ id }) => id === 'magic')?.level ?? null,
  };
  const setName = sets?.names[sets.active] ?? null;
  const hasStance = state.battleStance !== null;
  const isUnchanged =
    sent?.slots === actionBar.slots &&
    sent.sets === sets &&
    sent.hasStance === hasStance &&
    sent.player.vocation === player.vocation &&
    sent.player.level === player.level &&
    sent.player.magicLevel === player.magicLevel;

  return isUnchanged ? sent : { ...actionBar, setName, sets, player, hasStance };
}
