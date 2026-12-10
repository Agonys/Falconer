<script lang="ts">
  import type { ViewDefinition } from '@renderer/types/view';

  interface Props {
    view: ViewDefinition;
  }

  let { view }: Props = $props();
</script>

<div
  class="grid flex-1 place-items-center rounded-md border border-dashed border-line-strong p-4 text-center text-ink-muted"
>
  Our {view.label} screen goes here.
  {#if view.group === 'insight'}
    It works the same for regular and minimal characters.
  {:else}
    Minimal mode only: in regular mode the game's own page has it.
  {/if}
</div>
