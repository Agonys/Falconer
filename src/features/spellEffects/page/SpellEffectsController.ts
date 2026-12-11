import { BaseController } from '@page/BaseController';
import type { GameStateHook } from '@page/game/GameStateHook';
import type { PageLog } from '@page/log';
import type { PageSettings } from '@page/PageSettings';

/**
 * How see-through spell effects and missiles are, set through the game's own option, so its
 * Options slider shows the same. "Game" (0) leaves each game view's own value. See
 * docs/page-tweaks.md, "Spell effects".
 */
export class SpellEffectsController extends BaseController {
  readonly name = 'spellEffects';

  private hasWarned = false;

  constructor(
    private readonly gameState: GameStateHook,
    private readonly settings: PageSettings,
    private readonly log: PageLog,
  ) {
    super();
  }

  init(): void {
    this.settings.onChange(() => this.apply());
    this.gameState.onInstance(() => this.apply());
  }

  private apply(): void {
    const percent = this.settings.current.spellEffectOpacity;
    const gameState = this.gameState.instance;
    if (!percent || !gameState) return;

    const { spellEffectOpacity, setSpellEffectOpacity } = gameState;
    if (typeof spellEffectOpacity !== 'function' || typeof setSpellEffectOpacity !== 'function') {
      this.warnOnce();
      return;
    }

    if (spellEffectOpacity.call(gameState) !== percent) {
      setSpellEffectOpacity.call(gameState, percent);
    }
  }

  private warnOnce(): void {
    if (this.hasWarned) return;

    this.hasWarned = true;
    this.log.warn('the game has no spell effect opacity; spell effects stay as the game has them');
  }
}
