/**
 * Ctrl+F: the search field of what is in front focuses, with its text selected. The front of the
 * window (the focused pane, or an Insight page) is marked `data-search-scope`, a field
 * `data-search-field`. An open dialog takes over from the screen behind it. Among several fields
 * the one already typed in stays, else the first. False: there is none, and nothing happened.
 */
export function focusSearchField(root: ParentNode): boolean {
  const scope = root.querySelector('[data-search-scope]');
  if (!scope) return false;

  const fields = findShown<HTMLInputElement>(findFront(scope), '[data-search-field]');
  const field = fields.find((candidate) => candidate.matches(':focus')) ?? fields[0];
  if (!field) return false;

  field.focus();
  field.select();

  return true;
}

/** The dialog on top (one in the top layer is over the others, else the later one), or the scope. */
function findFront(scope: Element): Element {
  const dialogs = findShown<Element>(scope, '[role="dialog"]');
  const topLayer = dialogs.filter((dialog) => dialog.closest(':popover-open'));

  return topLayer.at(-1) ?? dialogs.at(-1) ?? scope;
}

/** Not the hidden ones: a narrow pane's other layout, a tab not shown. */
function findShown<Found extends Element>(scope: Element, selector: string): Found[] {
  return [...scope.querySelectorAll<Found>(selector)].filter((element) =>
    element.checkVisibility(),
  );
}
