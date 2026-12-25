<script lang="ts">
  import { type Snippet, untrack } from 'svelte';

  interface Props {
    label: string;
    /** Tailwind size of the window. */
    sizeClass?: string;
    onClose: () => void;
    onKeydown: (event: KeyboardEvent) => void;
    /** The window's body; the element marked `data-autofocus` gets the focus. */
    children: Snippet;
  }

  let { label, sizeClass = 'w-80', onClose, onKeydown, children }: Props = $props();

  const windowId = $props.id();

  /**
   * In the top layer, over the pane alone: its neighbours may be game views, drawn over the page.
   * Anchored to the pane, so the browser moves and sizes it with the pane whatever changes it (the
   * layout, the rail, a swap of panes, a line appearing above the screen).
   */
  function show(backdrop: HTMLDivElement): void {
    untrack(() => {
      const pane =
        backdrop.closest<HTMLElement>('[data-screen-scroll]') ?? document.documentElement;
      // One name per pane, shared by the windows open over it.
      const style = pane.style;
      if (!style.getPropertyValue('anchor-name')) {
        style.setProperty('anchor-name', `--pane-${windowId}`);
      }
      backdrop.style.setProperty('position-anchor', style.getPropertyValue('anchor-name'));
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

<!-- biome-ignore lint/a11y/noStaticElementInteractions: A mouse shortcut for Cancel: Escape and the button are the keyboard's way. -->
<div
  {@attach show}
  popover="manual"
  role="presentation"
  class="fixed top-[anchor(top)] right-auto bottom-auto left-[anchor(left)] m-0 h-[anchor-size(height)] max-h-none w-[anchor-size(width)] max-w-none items-center justify-center border-0 bg-black/60 p-2 text-xs text-ink open:flex"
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
    class="flex max-h-full {sizeClass} max-w-full flex-col gap-3 overflow-auto rounded-lg border border-line-strong bg-surface p-3 outline-none"
    onkeydown={onKeydown}
  >
    {@render children()}
  </div>
</div>
