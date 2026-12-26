import type { BattleSettings } from '@core/actionBar/ActionBar';
import type { BattleClick } from '@shared/views/Hunting';

const STANCES = ['defensive', 'balanced', 'aggressive'];
/** `follow-party-member` goes with a member; `follow-party-leader` isn't offered by itself. */
const TARGETS = [
  'nearest',
  'boss',
  'follow-party-member',
  'lowest-health',
  'highest-health',
  'lowest-health-percent',
  'highest-health-percent',
];
/** The game's own limits: 1 tile is chasing, the rest are kept. */
const MAX_DISTANCE_TILES = 4;

/** The settings after a click; null when the click asks for nothing the game offers. */
function applyClick(settings: BattleSettings, click: BattleClick): BattleSettings | null {
  switch (click.kind) {
    case 'stance':
      if (!STANCES.includes(click.stance) || click.stance === settings.stance) return null;

      return { ...settings, stance: click.stance };
    case 'distance': {
      const { tiles } = click;
      if (!Number.isInteger(tiles) || tiles < 1 || tiles > MAX_DISTANCE_TILES) return null;
      if (tiles === 1) {
        return settings.movement === 'chase' ? null : { ...settings, movement: 'chase' };
      }
      if (settings.movement === 'keep-distance' && settings.keepDistance === tiles) return null;

      return { ...settings, movement: 'keep-distance', keepDistance: tiles };
    }
    case 'kite':
      if (settings.movement !== 'keep-distance') return null;
      if (click.isOn === (settings.kite !== false)) return null;

      return { ...settings, kite: click.isOn };
    case 'target': {
      const { targetStrategy, followPlayerId } = click;
      if (!TARGETS.includes(targetStrategy)) return null;
      if (targetStrategy !== 'follow-party-member') {
        if (targetStrategy === settings.targetStrategy) return null;

        return { ...settings, targetStrategy };
      }
      if (followPlayerId === undefined) return null;
      const isSame =
        settings.targetStrategy === targetStrategy && settings.followPlayerId === followPlayerId;

      return isSame ? null : { ...settings, targetStrategy, followPlayerId };
    }
  }
}

export function createBattleSettings(
  settings: BattleSettings | null,
  click: BattleClick,
): BattleSettings | null {
  return settings ? applyClick(settings, click) : null;
}
