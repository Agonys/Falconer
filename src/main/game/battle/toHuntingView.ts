import type { SessionState } from '@core/session/SessionState';
import type { HuntingView } from '@shared/views/Hunting';

/** The Map's hunting controls and regeneration; the one already sent when neither changed. */
export function toHuntingView(state: SessionState, sent: HuntingView | null): HuntingView | null {
  const { battleSettings: settings, regeneration } = state;
  if (!settings && !regeneration) return sent;

  const isUnchanged =
    sent?.settings === settings &&
    sent.regeneration?.health === regeneration?.health &&
    sent.regeneration?.mana === regeneration?.mana;

  return isUnchanged ? sent : { settings, regeneration };
}
