<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    /** In the static layout: it isn't dragged, and keeps room for its scrollbar. */
    isFixed?: boolean;
    /** Buttons at the right end of the title bar. */
    actions?: Snippet;
    children: Snippet;
  }

  let { title, isFixed = false, actions, children }: Props = $props();
</script>

<!-- One of the Character screen's windows: a panel on the page, not a window of the system. -->
<section
  class="flex h-full min-h-0 min-w-0 flex-col rounded-md border border-line-strong bg-surface"
  aria-label={title}
>
  <!-- On the grid, the window is dragged by its title. -->
  <div
    class={[
      'flex items-center justify-between gap-2 border-b border-line py-1 pr-1.5 pl-3 select-none',
      !isFixed && 'cursor-move [.grid-stack-static_&]:cursor-auto',
    ]}
    data-window-handle
  >
    <h4 class="min-w-0 truncate py-0.5 text-sm font-bold">{title}</h4>
    {@render actions?.()}
  </div>
  <!-- A window lower than its content scrolls here, inside its border. -->
  <!-- The grid sizes the window by what this holds (CharacterGrid.svelte). -->
  <div
    class={['min-h-0 flex-1 overflow-y-auto', isFixed && '[scrollbar-gutter:stable]']}
    data-window-scroll
  >
    <div class="flex flex-col gap-3 p-3" data-window-content>{@render children()}</div>
  </div>
</section>
