<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    description: string;
    /** The setting's control, on the right. */
    children: Snippet;
    /** Under the description: a saved value the app only takes on at its next start. */
    note?: Snippet;
  }

  let { title, description, children, note }: Props = $props();
</script>

<div class="flex items-center justify-between gap-6 px-4 py-3">
  <div class="min-w-0">
    <h4 class="text-[13px] font-semibold">{title}</h4>
    {#if description}<p class="mt-[3px] text-xs text-ink-muted">{description}</p>{/if}
    {@render note?.()}
  </div>
  <div class="shrink-0">{@render children()}</div>
</div>
