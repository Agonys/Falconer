/**
 * The counter, in the bottom left corner of the game view, above everything. Zoomed out (the
 * tiles) it is drawn 3 times bigger from that corner, or it would be too small to read.
 */
export function getFrameRateStyles(counterClass: string, zoomedOutClass: string): string {
  return `
    .${counterClass} {
      position: fixed;
      left: 6px;
      bottom: 6px;
      z-index: 2147483647;
      padding: 3px 6px;
      border-radius: 4px;
      background: rgb(0 0 0 / 60%);
      color: #9ece6a;
      font: 600 12px/1 ui-monospace, monospace;
      pointer-events: none;
    }
    .${counterClass}.${zoomedOutClass} {
      transform: scale(3);
      transform-origin: bottom left;
    }
  `;
}
