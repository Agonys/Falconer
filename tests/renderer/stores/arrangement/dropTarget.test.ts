import { Arrangement } from '@renderer/stores/arrangement.svelte';
import { describe, expect, it } from 'vitest';

describe('drop target', () => {
  it('marks the slot being dragged over', () => {
    const arrangement = new Arrangement();
    arrangement.startDrag('slot-1', 'tile');
    arrangement.enter('slot-2', 'tile');
    expect(arrangement.dropTargetSlotId).toBe('slot-2');
  });

  it('ignores a target that cannot take the drop', () => {
    const arrangement = new Arrangement();
    arrangement.startDrag('slot-1', 'tile');
    arrangement.enter('slot-2', 'pane');
    expect(arrangement.dropTargetSlotId).toBeNull();
  });

  it('clears when leaving that slot', () => {
    const arrangement = new Arrangement();
    arrangement.startDrag('slot-1', 'tile');
    arrangement.enter('slot-2', 'tile');
    arrangement.leave('slot-2');
    expect(arrangement.dropTargetSlotId).toBeNull();
  });

  it('stays when leaving another slot', () => {
    const arrangement = new Arrangement();
    arrangement.startDrag('slot-1', 'tile');
    arrangement.enter('slot-2', 'tile');
    arrangement.leave('slot-3');
    expect(arrangement.dropTargetSlotId).toBe('slot-2');
  });
});

describe('endDrag', () => {
  it('forgets the drag and the target', () => {
    const arrangement = new Arrangement();
    arrangement.startDrag('slot-1', 'tile');
    arrangement.enter('slot-2', 'tile');
    arrangement.endDrag();

    expect(arrangement.draggedSlotId).toBeNull();
    expect(arrangement.dragSource).toBeNull();
    expect(arrangement.dropTargetSlotId).toBeNull();
  });
});
