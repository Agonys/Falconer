<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { ClassValue } from 'svelte/elements';

  interface Props {
    id: string;
    class?: ClassValue;
    children: Snippet;
  }

  let { id, class: extraClass, children }: Props = $props();

  let panel = $state<HTMLDivElement>();

  export function close(): void {
    panel?.hidePopover();
  }
</script>

<!-- A native popover: a click outside and Escape close it. -->
<div
  bind:this={panel}
  {id}
  popover="auto"
  class={[
    'fixed top-[anchor(bottom)] right-[anchor(right)] bottom-auto left-auto m-0 mt-1 flex-col rounded-lg border border-line-strong bg-surface p-3 text-xs text-ink open:flex',
    extraClass,
  ]}
  style:position-anchor="--{id}"
>
  {@render children()}
</div>
