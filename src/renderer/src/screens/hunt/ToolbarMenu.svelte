<script lang="ts">
  import AnchoredPopover from '@renderer/components/AnchoredPopover.svelte';
  import type { Snippet } from 'svelte';

  interface Props {
    label: string;
    isActive: boolean;
    icon: Snippet;
    children: Snippet;
  }

  let { label, isActive, icon, children }: Props = $props();

  const menuId = $props.id();
  const title = $derived(isActive ? `${label} (active)` : label);
</script>

<button
  type="button"
  class={[
    'relative grid size-10 shrink-0 place-items-center rounded-lg border bg-surface-raised hover:border-focus',
    isActive ? 'border-focus text-ink' : 'border-line text-ink-muted',
  ]}
  style:anchor-name="--{menuId}"
  popovertarget={menuId}
  aria-label={title}
  {title}
>
  <svg viewBox="0 0 24 24" class="size-4.5 fill-none stroke-current stroke-2" aria-hidden="true">
    {@render icon()}
  </svg>
  {#if isActive}
    <span class="absolute top-1 right-1 size-2 rounded-full bg-focus"></span>
  {/if}
</button>

<AnchoredPopover id={menuId} class="w-56 gap-3">
  {@render children()}
</AnchoredPopover>
