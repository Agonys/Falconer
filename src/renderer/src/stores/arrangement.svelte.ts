/**
 * Dragging tiles (swaps two tiles and what shows them) and Alt-dragging panes (swaps what two panes show), by slot
 * id (docs/layout.md, "Arranging").
 */
/** Tiles drop only on tiles and panes only on panes: the two drags do different things. */
export type DragSource = 'tile' | 'pane';

export class Arrangement {
  /** While Alt is held, panes can be dragged instead of used. */
  isAltHeld = $state(false);

  draggedSlotId = $state<string | null>(null);

  dragSource = $state<DragSource | null>(null);

  dropTargetSlotId = $state<string | null>(null);

  startDrag(slotId: string, source: DragSource): void {
    this.draggedSlotId = slotId;
    this.dragSource = source;
  }

  /** Whether a drop on this tile or pane would change anything. */
  canDropOn(slotId: string, target: DragSource): boolean {
    return (
      this.dragSource === target && this.draggedSlotId !== null && this.draggedSlotId !== slotId
    );
  }

  enter(slotId: string, target: DragSource): void {
    if (this.canDropOn(slotId, target)) this.dropTargetSlotId = slotId;
  }

  leave(slotId: string): void {
    if (this.dropTargetSlotId === slotId) this.dropTargetSlotId = null;
  }

  endDrag(): void {
    this.draggedSlotId = null;
    this.dragSource = null;
    this.dropTargetSlotId = null;
  }
}

export const arrangement = new Arrangement();
