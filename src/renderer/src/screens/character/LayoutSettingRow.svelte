<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    description: string;
    /** The switch. */
    children: Snippet;
  }

  let { title, description, children }: Props = $props();
</script>

<div class="flex items-center justify-between gap-3">
  <div class="min-w-0">
    <p class="font-semibold">{title}</p>
    <p class="text-ink-muted">{description}</p>
  </div>
  {@render children()}
</div>
