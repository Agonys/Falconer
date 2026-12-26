# Code style

How we write code. Biome formats and lints; beyond that: full, descriptive names (no abbreviations, no one-letter
variables), small functions, early returns, one main function or class per file named after the
file, tunable numbers with the unit in the name (`POLL_MS`), lines up to 100 characters.

- A guard sits right under the value it checks, with no blank line between them.
- A `return` with a value has a blank line before it, unless the line above only builds that
  value. A bare `return;` stays right under the line before it.
- An `if` whose body is one short statement stays on one line without braces
  (`if (!view) throw …;`). A body that does work gets braces once the line is long or only just
  fits; never a wrapped body. Guards side by side take the same form.

```ts
export function getView(viewId: string): ViewDefinition {
  const view = VIEWS.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Unknown view ${viewId}`);

  return view;
}
```

**Styling:** Tailwind utility classes in the markup, no `<style>` blocks. Tokens (colours, named
sizes) live in `@theme` in `src/renderer/src/app.css`: add one there rather than repeating an
arbitrary value; shared rules go there as `@layer base` or `@utility`. A state that changes a
colour picks one class, never two of the same property. Tiles and panes are size containers
(`@max-[280px]/tile:hidden`).

**Services:** what one game area does lives in its `<Area>Service`. A service is given what it
needs (the connections, sending, a clock) through its constructor, as small interfaces, when it
would otherwise reach into another class's internals or a test has to replace it. Plain imports are
fine for pure functions.
