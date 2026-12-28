<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    /** What the button does, as its name and tooltip. */
    label: string;
    /** Something is chosen in the menu: the button says so. */
    isActive: boolean;
    /** The inside of the button's 24 by 24 line icon. */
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
  <svg viewBox="0 0 24 24" class="size-[18px] fill-none stroke-current stroke-2" aria-hidden="true">
    {@render icon()}
  </svg>
  {#if isActive}
    <span class="absolute top-1 right-1 size-2 rounded-full bg-focus"></span>
  {/if}
</button>

<!-- A native popover: a click outside and Escape close it. -->
<div
  id={menuId}
  popover="auto"
  class="fixed top-[anchor(bottom)] right-[anchor(right)] bottom-auto left-auto m-0 mt-1 w-56 flex-col gap-3 rounded-lg border border-line-strong bg-surface p-3 text-xs text-ink open:flex"
  style:position-anchor="--{menuId}"
>
  {@render children()}
</div>
