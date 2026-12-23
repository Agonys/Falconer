<script lang="ts">
  import { placeMenu } from '@renderer/screens/character/itemMenu/placeMenu';

  interface Props {
    name: string;
    /** Where it was asked for, in the window. */
    point: { x: number; y: number };
    onRemove: () => void;
    onClose: () => void;
  }

  let { name, point, onRemove, onClose }: Props = $props();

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
  class="fixed inset-0 m-0 size-full max-h-none max-w-none border-0 bg-transparent p-0 text-xs text-ink"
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
    aria-label={name}
    class="absolute flex min-w-32 flex-col rounded-lg border border-line-strong bg-surface-raised p-1 shadow-lg"
    style:top="{place.top}px"
    style:left="{place.left}px"
  >
    <button
      type="button"
      role="menuitem"
      class="rounded px-2.5 py-1.5 text-left hover:bg-surface-sunken"
      onclick={onRemove}
    >
      Remove
    </button>
  </div>
</div>
