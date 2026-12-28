import AnchoredPopover from '@renderer/components/AnchoredPopover.svelte';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';

describe('AnchoredPopover', () => {
  test('is a self-closing popover under the button that names it, with its own classes', () => {
    const { body } = render(AnchoredPopover, {
      props: {
        id: 'sort',
        class: 'w-56',
        children: createRawSnippet(() => ({ render: () => 'x' })),
      },
    });

    expect(body).toContain('id="sort"');
    expect(body).toContain('popover="auto"');
    expect(body).toContain('position-anchor: --sort');
    expect(body).toMatch(/class="[^"]*open:flex w-56/);
  });
});
