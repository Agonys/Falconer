<script lang="ts">
  import { keyBindings } from '@renderer/stores/keyBindings.svelte';
  import { searchTarget } from '@renderer/stores/searchTarget.svelte';
  import { formatKeyChord } from '@shared/keyboard/formatKeyChord';
  import type { Snippet } from 'svelte';
  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLInputAttributes, 'class' | 'value' | 'type'> {
    value: string;
    /** The box round the field: its place in the layout. */
    class?: string;
    inputClass: string;
    /** Drawn over the field's left end; the field leaves room for it through `inputClass`. */
    icon?: Snippet;
  }

  let {
    value = $bindable(),
    class: boxClass = '',
    inputClass,
    icon,
    ...attributes
  }: Props = $props();

  const KEY_GAP_PX = 12;

  let input = $state<HTMLInputElement>();
  let keyWidthPx = $state(0);

  const isTarget = $derived(input !== undefined && searchTarget.current === input);
</script>

<!-- Every search field of the window is one of these: Ctrl+F finds it, and it says so. -->
<div class={['relative flex', boxClass]}>
  {@render icon?.()}
  <!-- The text and the field's own clear button stop short of the key, however long it is. -->
  <input
    {...attributes}
    type="search"
    data-search-field
    class={['w-full min-w-0', inputClass]}
    style:padding-right={isTarget ? `${keyWidthPx + KEY_GAP_PX}px` : null}
    bind:this={input}
    bind:value
  />
  {#if isTarget}
    <kbd
      class="pointer-events-none absolute top-1/2 right-1.5 -translate-y-1/2 rounded border border-line-strong px-1 text-[11px] whitespace-nowrap text-ink-muted"
      bind:offsetWidth={keyWidthPx}
    >
      {formatKeyChord(keyBindings.current['hunt-search'])}
    </kbd>
  {/if}
</div>
