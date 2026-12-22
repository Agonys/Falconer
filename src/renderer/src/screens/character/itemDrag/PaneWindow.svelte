<script lang="ts">
  import { type Snippet, untrack } from 'svelte';

  interface Props {
    label: string;
    onClose: () => void;
    onKeydown: (event: KeyboardEvent) => void;
    /** The window's body; the element marked `data-autofocus` gets the focus. */
    children: Snippet;
  }

  let { label, onClose, onKeydown, children }: Props = $props();

  let bounds = $state({ top: 0, left: 0, width: 0, height: 0 });
  let pane: Element = document.documentElement;

  function measure(): void {
    const { top, left, width, height } = pane.getBoundingClientRect();
    bounds = { top, left, width, height };
  }

  /** In the top layer, over the pane alone: its neighbours may be game views, drawn over the page. */
  function show(backdrop: HTMLDivElement): void {
    untrack(() => {
      pane = backdrop.closest('[data-screen-scroll]') ?? document.documentElement;
      measure();
      backdrop.showPopover();
      backdrop.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
    });
  }

  function isOnBackdrop(event: Event): boolean {
    return event.target === event.currentTarget;
  }

  /** Dragging a slider out of the window and letting go isn't a close. */
  let pressStartedOnBackdrop = false;
</script>

<svelte:window onresize={measure} />

<!-- biome-ignore lint/a11y/noStaticElementInteractions: A mouse shortcut for Cancel: Escape and the button are the keyboard's way. -->
<div
  {@attach show}
  popover="manual"
  role="presentation"
  class="fixed m-0 max-h-none max-w-none items-center justify-center border-0 bg-black/60 p-2 text-xs text-ink open:flex"
  style:top="{bounds.top}px"
  style:left="{bounds.left}px"
  style:width="{bounds.width}px"
  style:height="{bounds.height}px"
  onpointerdown={(event) => {
    pressStartedOnBackdrop = isOnBackdrop(event);
  }}
  onclick={(event) => {
    if (pressStartedOnBackdrop && isOnBackdrop(event)) onClose();
  }}
  oncontextmenu={(event) => event.preventDefault()}
>
  <div
    role="dialog"
    aria-label={label}
    tabindex="-1"
    class="flex max-h-full w-80 max-w-full flex-col gap-3 overflow-auto rounded-lg border border-line-strong bg-surface p-3 outline-none"
    onkeydown={onKeydown}
  >
    {@render children()}
  </div>
</div>
