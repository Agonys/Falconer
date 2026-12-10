<script lang="ts">
  import type { ViewDefinition } from '../types';

  interface Props {
    view: ViewDefinition;
  }

  let { view }: Props = $props();
</script>

<div class="placeholder">
  Our {view.label} screen goes here.
  {#if view.group === 'insight'}
    It works the same for regular and minimal characters.
  {:else}
    Minimal mode only: in regular mode the game's own page has it.
  {/if}
</div>

<style>
  .placeholder {
    display: grid;
    flex: 1;
    place-items: center;
    padding: 16px;
    border: 1px dashed var(--border-strong);
    border-radius: var(--radius);
    color: var(--ink-muted);
    text-align: center;
  }
</style>
