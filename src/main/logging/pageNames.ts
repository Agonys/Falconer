import type { WebContents } from 'electron';

const names = new WeakMap<WebContents, string>();

/** The name a page's lines carry in the log: "window", later "slot 1" for a game view. */
export function namePage(contents: WebContents, name: string): void {
  names.set(contents, name);
}

export function getPageName(contents: WebContents): string {
  return names.get(contents) ?? `page ${contents.id}`;
}
