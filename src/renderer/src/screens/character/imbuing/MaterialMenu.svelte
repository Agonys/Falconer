<script lang="ts">
  import { placeMenu } from '@renderer/screens/character/itemMenu/placeMenu';

  interface Props {
    name: string;
    /** Where it was asked for, in the window. */
    point: { x: number; y: number };
    onMarket: () => void;
    onClose: () => void;
  }

  let { name, point, onMarket, onClose }: Props = $props();

  let width = $state(0);
  let height = $state(0);
  const place = $derived(
    placeMenu(
      point,
      { width, height },
      { top: 0, left: 0, right: window.innerWidth, bottom: window.innerHeight },
    ),
  );

  /** In the top layer, so the shrine window doesn't clip it. */
  function show(backdrop: HTMLDivElement): void {
    backdrop.showPopover();
  }
</script>

<svelte:window onblur={onClose} onresize={onClose} />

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
    if (event.target === event.currentTarget) onClose();
  }}
>
  <div
    bind:offsetWidth={width}
    bind:offsetHeight={height}
    role="menu"
    aria-label={name}
    class="absolute flex w-40 flex-col gap-1 rounded-lg border border-line-strong bg-surface-raised p-2 shadow-lg"
    style:top="{place.top}px"
    style:left="{place.left}px"
  >
    <h5 class="text-sm font-semibold first-letter:uppercase">{name}</h5>
    <button
      type="button"
      role="menuitem"
      class="min-h-7 rounded border border-line text-ink-muted"
      title="Not available yet"
      disabled
    >
      Cyclopedia
    </button>
    <button
      type="button"
      role="menuitem"
      class="min-h-7 rounded border border-line-strong hover:border-focus"
      onclick={onMarket}
    >
      Market
    </button>
  </div>
</div>
