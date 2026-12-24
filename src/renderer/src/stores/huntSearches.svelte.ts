/**
 * What was typed in each character's hunt search, kept while the app runs: a Hunt screen opened
 * again in its pane still has it.
 */
class HuntSearches {
  private queries = $state<Record<string, string>>({});

  reset(characterId: string): void {
    delete this.queries[characterId];
  }

  get(characterId: string): string {
    return this.queries[characterId] ?? '';
  }

  set(characterId: string, query: string): void {
    this.queries[characterId] = query;
  }
}

export const huntSearches = new HuntSearches();
