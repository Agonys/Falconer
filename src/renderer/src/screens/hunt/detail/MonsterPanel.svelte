<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    /** A control at the heading's right. */
    action?: Snippet;
    children: Snippet;
  }

  let { title, action, children }: Props = $props();
</script>

<!-- A part of a monster's card: a gold heading, without a box of its own. -->
<section class="flex min-w-0 flex-col gap-1" aria-label={title}>
  <div class="flex h-5 flex-none items-center justify-between gap-2">
    <h6 class="text-[11px] font-bold tracking-wide text-gold uppercase">{title}</h6>
    {@render action?.()}
  </div>
  {@render children()}
</section>
