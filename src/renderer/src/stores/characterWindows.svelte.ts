/** Which of the Character screen's windows each character has closed, for this run only. */
class CharacterWindows {
  private closed = $state.raw<Record<string, ReadonlySet<string>>>({});

  isOpen(characterId: string, windowId: string): boolean {
    return !this.closed[characterId]?.has(windowId);
  }

  toggle(characterId: string, windowId: string): void {
    const closed = new Set(this.closed[characterId]);
    if (!closed.delete(windowId)) closed.add(windowId);
    this.closed = { ...this.closed, [characterId]: closed };
  }
}

export const characterWindows = new CharacterWindows();
