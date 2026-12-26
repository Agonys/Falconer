<script lang="ts">
  import { placeMenu } from '@renderer/screens/character/itemMenu/placeMenu';

  interface Props {
    /** What it is about, for screen readers. */
    label: string;
    entries: { label: string; isDanger?: boolean; onChoose: () => void }[];
    /** Where it was asked for, in the window. */
    point: { x: number; y: number };
    onClose: () => void;
  }

  let { label, entries, point, onClose }: Props = $props();

  let width = $state(0);
  let height = $state(0);
  const place = $derived(
    placeMenu(
      point,
      { width, height },
      { top: 0, left: 0, right: window.innerWidth, bottom: window.innerHeight },
    ),
  );

  /** In the top layer, so no card or pane clips it. */
  function show(backdrop: HTMLDivElement): void {
    backdrop.showPopover();
    backdrop.querySelector('button')?.focus({ preventScroll: true });
  }

  function closeByKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') onClose();
  }
</script>

<svelte:window onkeydown={closeByKey} onblur={onClose} onresize={onClose} />

<!-- Covers the window: the click that closes the menu presses nothing else. -->
<!-- biome-ignore lint/a11y/noStaticElementInteractions: A mouse shortcut: Escape is the keyboard's way to close. -->
<div
  {@attach show}
  popover="manual"
  role="presentation"
  class="fixed inset-0 m-0 size-full max-h-none max-w-none border-0 bg-transparent p-0 text-xs text-ink [-webkit-app-region:no-drag]"
  onclick={(event) => {
    if (event.target === event.currentTarget) onClose();
  }}
  oncontextmenu={(event) => {
    event.preventDefault();
    onClose();
  }}
>
  <div
    bind:offsetWidth={width}
    bind:offsetHeight={height}
    role="menu"
    aria-label={label}
    class="absolute flex min-w-32 flex-col rounded-lg border border-line-strong bg-surface-raised p-1 shadow-lg"
    style:top="{place.top}px"
    style:left="{place.left}px"
  >
    {#each entries as entry (entry.label)}
      <button
        type="button"
        role="menuitem"
        class={[
          'rounded px-2.5 py-1.5 text-left hover:bg-surface-sunken',
          entry.isDanger && 'text-loss',
        ]}
        onclick={entry.onChoose}
      >
        {entry.label}
      </button>
    {/each}
  </div>
</div>
