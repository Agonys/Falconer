<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    children: Snippet;
  }

  let { title, children }: Props = $props();
</script>

<section class="mt-4">
  <h4 class="text-xs font-semibold tracking-wide text-ink-muted uppercase">{title}</h4>
  <div class="divide-y divide-line">{@render children()}</div>
</section>
