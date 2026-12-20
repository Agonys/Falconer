import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

describe('toggleMode', () => {
  it('switches a regular character to minimal', () => {
    const workspace = createTestWorkspace();
    workspace.toggleMode('character-1');
    expect(workspace.getCharacter('character-1').mode).toBe('minimal');
  });

  it('switches a minimal character back to regular', () => {
    const workspace = createTestWorkspace();
    workspace.toggleMode('character-1');
    workspace.toggleMode('character-1');
    expect(workspace.getCharacter('character-1').mode).toBe('regular');
  });

  it('moves the character to a view the new mode has', () => {
    const workspace = createTestWorkspace();
    workspace.toggleMode('character-1');
    expect(workspace.getCharacter('character-1').viewId).toBe('character');
  });
});
