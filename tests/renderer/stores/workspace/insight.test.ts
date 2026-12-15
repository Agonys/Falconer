import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

describe('Insight page', () => {
  it('opens in place of the panes, which stay as they were', () => {
    const workspace = createTestWorkspace('grid');
    const panes = [...workspace.paneSlotIds];

    workspace.openInsight('session');

    expect(workspace.insightViewId).toBe('session');
    expect(workspace.paneSlotIds).toEqual(panes);
  });

  it('selects no slot while open, and the focused one again after', () => {
    const workspace = createTestWorkspace('grid');
    const focused = workspace.focusedSlotId;

    workspace.openInsight('session');
    expect(workspace.selectedSlotId).toBeNull();

    workspace.closeInsight();
    expect(workspace.selectedSlotId).toBe(focused);
  });

  it('brings a character on screen, focused, from a card (watch)', () => {
    const workspace = createTestWorkspace('single');
    const other = workspace.slots[2].id;
    workspace.openInsight('session');

    workspace.focusSlot(other);

    expect(workspace.insightViewId).toBeNull();
    expect(workspace.selectedSlotId).toBe(other);
    expect(workspace.paneSlotIds).toContain(other);
  });

  it('closes on a tile click, even the focused one', () => {
    const workspace = createTestWorkspace('grid');
    workspace.openInsight('drops');

    workspace.focusSlot(workspace.focusedSlotId);

    expect(workspace.insightViewId).toBeNull();
  });

  it('closes on a Game item, a layout change and full size', () => {
    const workspace = createTestWorkspace('grid');

    workspace.openInsight('session');
    workspace.openView('character-1', 'game');
    expect(workspace.insightViewId).toBeNull();

    workspace.openInsight('session');
    workspace.setLayout('single');
    expect(workspace.insightViewId).toBeNull();

    workspace.openInsight('session');
    workspace.showFullSize(1);
    expect(workspace.insightViewId).toBeNull();
  });

  it('never changes what a character shows', () => {
    const workspace = createTestWorkspace();
    workspace.openInsight('analysis');

    expect(workspace.getCharacter('character-1').viewId).toBe('game');
  });
});
