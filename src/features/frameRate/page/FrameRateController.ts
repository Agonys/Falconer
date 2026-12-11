import { BaseController } from '@page/BaseController';
import { addStyles } from '@page/dom/addStyles';
import type { GameLoop } from '@page/game/GameScene';
import type { GameSceneHook } from '@page/game/GameSceneHook';
import type { PageSettings } from '@page/PageSettings';
import type { PageZoom } from '@page/PageZoom';
import { getFrameRateStyles } from './getFrameRateStyles';

const COUNTER_CLASS = 'falconer-frame-rate';
/** On the counter while the page is zoomed out (the tiles): drawn bigger, to stay readable. */
const ZOOMED_OUT_CLASS = 'is-zoomed-out';
const UNKNOWN_TEXT = '– FPS';
const COUNTER_UPDATE_MS = 1000;

/**
 * The game's frame rate: a limit, and a counter in the corner. See docs/page-tweaks.md,
 * "Frame rate".
 */
export class FrameRateController extends BaseController {
  readonly name = 'frameRate';

  private readonly counter = document.createElement('div');
  private readonly countedLoops = new WeakSet<GameLoop>();
  /** The limit the game gave each loop, put back by "Game". */
  private readonly gameLimits = new WeakMap<GameLoop, number>();

  private frames = 0;
  private countingSince = performance.now();

  constructor(
    private readonly gameScene: GameSceneHook,
    private readonly settings: PageSettings,
    private readonly zoom: PageZoom,
  ) {
    super();
  }

  init(): void {
    this.counter.className = COUNTER_CLASS;
    addStyles(getFrameRateStyles(COUNTER_CLASS, ZOOMED_OUT_CLASS));
    this.zoom.onChange((zoom) => this.counter.classList.toggle(ZOOMED_OUT_CLASS, zoom < 1));

    this.settings.onChange(() => this.apply());
    this.gameScene.onInstance(() => this.apply());
    setInterval(() => this.renderCounter(), COUNTER_UPDATE_MS);
  }

  private apply(): void {
    this.applyLimit();
    this.renderCounter();
  }

  private applyLimit(): void {
    const loop = this.gameScene.instance?.game.loop;
    if (!loop) return;

    if (!this.gameLimits.has(loop)) this.gameLimits.set(loop, loop.fpsLimit);
    const limit = this.settings.current.frameRateLimit || (this.gameLimits.get(loop) ?? 0);
    // Setting it restarts the loop.
    if (loop.fpsLimit !== limit) loop.setFPSLimit(limit);
  }

  private renderCounter(): void {
    if (!this.settings.current.showFrameRate) {
      this.counter.remove();
      return;
    }

    const loop = this.gameScene.instance?.game.loop;
    const isCounting = this.counter.isConnected && !!loop && this.countedLoops.has(loop);
    if (!this.counter.isConnected) document.body.append(this.counter);
    if (loop) this.countFrames(loop);

    const text = isCounting ? `${this.takeFrameRate()} FPS` : UNKNOWN_TEXT;
    if (this.counter.textContent !== text) this.counter.textContent = text;
    if (!isCounting) this.restartCount();
  }

  /** Frames the game drew since the last reading, per second. */
  private takeFrameRate(): number {
    const seconds = (performance.now() - this.countingSince) / 1000;
    const frameRate = Math.round(this.frames / seconds);
    this.restartCount();

    return frameRate;
  }

  private restartCount(): void {
    this.frames = 0;
    this.countingSince = performance.now();
  }

  /** Phaser's own count includes the frames its limit skips, so the game's step is counted. */
  private countFrames(loop: GameLoop): void {
    if (this.countedLoops.has(loop)) return;

    const step = loop.callback;
    this.countedLoops.add(loop);
    loop.callback = (time, delta) => {
      this.frames++;
      step.call(loop, time, delta);
    };
  }
}
