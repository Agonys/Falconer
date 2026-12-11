import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

describe('showInGameCharacter', () => {
  it("shows the game's character on the slot's tile, promoted by level", () => {
    const workspace = createTestWorkspace();
    workspace.showInGameCharacter('slot-1', { name: 'Agonys', level: 223, vocation: 'paladin' });

    expect(workspace.getSlot('slot-1').character).toMatchObject({
      name: 'Agonys',
      level: 223,
      vocation: 'Royal Paladin',
    });
  });

  it('keeps the base vocation below the promotion level', () => {
    const workspace = createTestWorkspace();
    workspace.showInGameCharacter('slot-1', { name: 'Fresh', level: 8, vocation: 'druid' });

    expect(workspace.getSlot('slot-1').character?.vocation).toBe('Druid');
  });
});
