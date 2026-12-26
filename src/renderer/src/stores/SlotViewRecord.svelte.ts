/** One view of every slot. A whole record of its own: its readers wake only when it changes. */
export class SlotViewRecord<View> {
  // Whole views, replaced on each update: no deep proxies.
  private views = $state.raw<Record<string, View | null>>({});

  get(slotId: string): View | null {
    return this.views[slotId] ?? null;
  }

  set(slotId: string, view: View | null): void {
    this.views = { ...this.views, [slotId]: view };
  }
}
