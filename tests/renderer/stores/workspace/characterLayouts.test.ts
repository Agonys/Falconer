import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

const LEFT = { overview: { x: 0, y: 0, w: 8 } };
const RIGHT = { overview: { x: 16, y: 0, w: 8 } };

describe('character layouts, not synced', () => {
  it('each character starts from the shared one and changes its own', () => {
    const workspace = createTestWorkspace();
    workspace.characterLayouts = { '24': LEFT };
    workspace.saveCharacterLayout('Aldric', 24, RIGHT);

    expect(workspace.layoutsOf('Aldric')['24']).toEqual(RIGHT);
    expect(workspace.layoutsOf('Brynja')['24']).toEqual(LEFT);
    expect(workspace.characterLayouts['24']).toEqual(LEFT);
  });

  it("resets one character's layout to the default, not to the shared one", () => {
    const workspace = createTestWorkspace();
    workspace.characterLayouts = { '24': LEFT, '48': LEFT };
    workspace.resetCharacterLayout('Aldric', 24);

    expect(workspace.layoutsOf('Aldric')).toEqual({ '48': LEFT });
    expect(workspace.layoutsOf('Brynja')['24']).toEqual(LEFT);
  });
});

describe('character layouts, synced', () => {
  it("copies the character's layout to all, at every width", () => {
    const workspace = createTestWorkspace();
    workspace.saveCharacterLayout('Aldric', 24, RIGHT);
    workspace.saveCharacterLayout('Aldric', 48, LEFT);
    workspace.saveCharacterLayout('Brynja', 24, LEFT);
    workspace.syncCharacterLayouts('Aldric');

    expect(workspace.layoutsOf('Brynja')).toEqual({ '24': RIGHT, '48': LEFT });
    expect(workspace.ownCharacterLayouts).toEqual({});
  });

  it("a change or reset by any character is every character's", () => {
    const workspace = createTestWorkspace();
    workspace.syncCharacterLayouts('Aldric');
    workspace.saveCharacterLayout('Brynja', 24, RIGHT);
    expect(workspace.layoutsOf('Aldric')['24']).toEqual(RIGHT);

    workspace.resetCharacterLayout('Aldric', 24);
    expect(workspace.layoutsOf('Brynja')).toEqual({});
  });

  it('turned off, leaves each with a copy that changes on its own', () => {
    const workspace = createTestWorkspace();
    workspace.syncCharacterLayouts('Aldric');
    workspace.saveCharacterLayout('Aldric', 24, LEFT);
    workspace.unsyncCharacterLayouts();
    workspace.saveCharacterLayout('Brynja', 24, RIGHT);

    expect(workspace.layoutsOf('Aldric')['24']).toEqual(LEFT);
    expect(workspace.layoutsOf('Brynja')['24']).toEqual(RIGHT);
  });
});
