import { FrameRateMeter } from '@features/frameRate/renderer/FrameRateMeter.svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const FRAME_MS = 1000 / 165;

describe('FrameRateMeter', () => {
  let frames: Map<number, FrameRequestCallback>;
  let lastRequest: number;
  let now: number;
  let visibilityChanged: () => void;

  beforeEach(() => {
    frames = new Map();
    lastRequest = 0;
    now = 0;
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.set(++lastRequest, callback);

      return lastRequest;
    });
    vi.stubGlobal('cancelAnimationFrame', (request: number) => frames.delete(request));
    vi.stubGlobal('document', {
      addEventListener: (_type: string, listener: () => void) => {
        visibilityChanged = listener;
      },
      removeEventListener: () => {},
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  function drawFrames(count: number, frameMs = FRAME_MS): void {
    for (let frame = 0; frame < count; frame++) {
      now += frameMs;
      const due = [...frames.values()];
      frames.clear();
      for (const callback of due) callback(now);
    }
  }

  it('asks for no frame until watched, and none once nobody watches', () => {
    const meter = new FrameRateMeter();
    expect(frames.size).toBe(0);

    const stopFirst = meter.watch();
    const stopSecond = meter.watch();
    expect(frames.size).toBe(1);

    stopFirst();
    drawFrames(3);
    expect(frames.size).toBe(1);

    stopSecond();
    expect(frames.size).toBe(0);
  });

  it('reports the frames of each second', () => {
    const meter = new FrameRateMeter();
    meter.watch();

    drawFrames(100);
    expect(meter.framesPerSecond).toBeNull();

    drawFrames(100);
    expect(meter.framesPerSecond).toBe(165);

    drawFrames(130, 1000 / 60);
    expect(meter.framesPerSecond).toBe(60);
  });

  it('leaves out the time the window was hidden', () => {
    const meter = new FrameRateMeter();
    meter.watch();
    drawFrames(200);

    visibilityChanged();
    now += 60_000;
    drawFrames(200);

    expect(meter.framesPerSecond).toBe(165);
  });
});
