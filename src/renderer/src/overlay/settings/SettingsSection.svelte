<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    children: Snippet;
  }

  let { title, children }: Props = $props();
</script>

<!-- A headed card of setting rows, a line between each. -->
<section>
  <h3 class="mt-[18px] mb-2.5 ml-0.5 text-[15px] font-semibold">{title}</h3>
  <div class="divide-y divide-line rounded-[10px] border border-line bg-surface-raised">
    {@render children()}
  </div>
</section>
