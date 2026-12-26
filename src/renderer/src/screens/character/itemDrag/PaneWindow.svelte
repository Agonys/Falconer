<script lang="ts">
  import { closeOnBackdropClick } from '@renderer/components/closeOnBackdropClick';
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
</script>

<!-- biome-ignore lint/a11y/noStaticElementInteractions: Only keeps the system's menu off the window. -->
<div
  {@attach show}
  popover="manual"
  role="presentation"
  class="fixed top-[anchor(top)] right-auto bottom-auto left-[anchor(left)] m-0 h-[anchor-size(height)] max-h-none w-[anchor-size(width)] max-w-none items-center justify-center border-0 bg-black/60 p-2 text-xs text-ink open:flex"
  {@attach closeOnBackdropClick(() => onClose())}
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
