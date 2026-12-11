type ZoomListener = (zoom: number) => void;

/** The view's zoom factor, as main last sent it: 1 in one pane, below 1 in the tiles. */
export class PageZoom {
  private zoom = 1;

  private readonly listeners: ZoomListener[] = [];

  get current(): number {
    return this.zoom;
  }

  /** Now, and again on every change. */
  onChange(listener: ZoomListener): void {
    this.listeners.push(listener);
    listener(this.zoom);
  }

  apply(zoom: number): void {
    if (zoom === this.zoom) return;

    this.zoom = zoom;
    for (const listener of this.listeners) listener(zoom);
  }
}

export const pageZoom = new PageZoom();
