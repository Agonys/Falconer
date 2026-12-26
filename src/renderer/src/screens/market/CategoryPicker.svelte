<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import LayoutGrid from '@lucide/svelte/icons/layout-grid';
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { FIELD_CLASSES } from './fieldClasses';
  import { ALL_CATEGORIES_ITEM_ID, type MarketCategory } from './marketCategories';

  interface Props {
    categories: MarketCategory[];
    /** null: all of them. */
    chosen: number | null;
    onChoose: (category: number | null) => void;
  }

  let { categories, chosen, onChoose }: Props = $props();

  /** How long typed letters stay one word. */
  const TYPING_PAUSE_MS = 600;
  const MARGIN_PX = 8;

  const menuId = $props.id();
  const current = $derived(categories.find(({ id }) => id === chosen));
  let trigger: HTMLButtonElement;
  let menu: HTMLDivElement;
  let typed = '';
  let typedAt = 0;

  function listOptions(): HTMLButtonElement[] {
    return [...menu.querySelectorAll<HTMLButtonElement>('[role="option"]')];
  }

  /** No taller than what is left of its pane, so it scrolls inside a quarter one. */
  function fit(event: ToggleEvent): void {
    if (event.newState !== 'open') return;

    const pane = trigger.closest('[data-screen-scroll]');
    const bottom = pane?.getBoundingClientRect().bottom ?? window.innerHeight;
    menu.style.maxHeight = `${bottom - trigger.getBoundingClientRect().bottom - MARGIN_PX}px`;
  }

  function focusChosen(event: ToggleEvent): void {
    if (event.newState !== 'open') return;

    menu.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
  }

  function choose(category: number | null): void {
    onChoose(category);
    menu.hidePopover();
    trigger.focus();
  }

  /** Enter, Space and a click open it by themselves; the arrows do too, as a select's. */
  function openByArrow(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

    event.preventDefault();
    menu.showPopover({ source: trigger });
  }

  function findTyped(options: HTMLButtonElement[], letter: string): HTMLButtonElement | undefined {
    const now = Date.now();
    typed = now - typedAt > TYPING_PAUSE_MS ? letter : typed + letter;
    typedAt = now;

    return options.find((option) => option.dataset.name?.startsWith(typed));
  }

  /** Escape and a click outside are the popover's own. */
  function moveByKey(event: KeyboardEvent): void {
    if (event.key === 'Tab') {
      menu.hidePopover();
      return;
    }

    const options = listOptions();
    const at = options.indexOf(document.activeElement as HTMLButtonElement);
    const targets: Record<string, HTMLButtonElement | undefined> = {
      ArrowDown: options[Math.min(at + 1, options.length - 1)],
      ArrowUp: options[Math.max(at - 1, 0)],
      Home: options[0],
      End: options.at(-1),
    };
    const isLetter = event.key.length === 1 && event.key !== ' ' && !event.ctrlKey;
    const target = isLetter ? findTyped(options, event.key.toLowerCase()) : targets[event.key];
    if (!target) return;

    event.preventDefault();
    target.focus();
  }
</script>

{#snippet picture(itemId: number)}
  <span class="grid size-5 flex-none place-items-center">
    <GameIcon
      src={itemIconUrl(itemId)}
      fallback={itemId === ALL_CATEGORIES_ITEM_ID ? LayoutGrid : Package}
      size={20}
    />
  </span>
{/snippet}

{#snippet option(id: number | null, name: string, count: number | null, itemId: number)}
  <button
    type="button"
    role="option"
    class={[
      'flex h-7 flex-none items-center gap-2 rounded-md px-1.5 text-left hover:bg-line/60',
      'focus-visible:bg-line focus-visible:outline-none',
      id === chosen ? 'bg-line text-ink' : 'text-ink-muted',
    ]}
    aria-selected={id === chosen}
    data-name={name.toLowerCase()}
    tabindex="-1"
    onclick={() => choose(id)}
  >
    {@render picture(itemId)}
    <span class="min-w-0 flex-1 truncate">{name}</span>
    {#if count !== null}
      <span class="flex-none tabular-nums">{count}</span>
    {/if}
    <Check class={['flex-none', id !== chosen && 'invisible']} size={12} aria-hidden="true" />
  </button>
{/snippet}

<button
  bind:this={trigger}
  type="button"
  class="{FIELD_CLASSES} flex flex-none items-center gap-2 text-left hover:border-focus"
  style:anchor-name="--{menuId}"
  popovertarget={menuId}
  aria-haspopup="listbox"
  aria-label="Category: {current?.name ?? 'All categories'}"
  onkeydown={openByArrow}
>
  {@render picture(current?.iconItemId ?? ALL_CATEGORIES_ITEM_ID)}
  <span class="min-w-0 flex-1 truncate">{current?.name ?? 'All categories'}</span>
  <ChevronDown class="flex-none text-ink-muted" size={14} aria-hidden="true" />
</button>

<!-- A native popover: a click outside and Escape close it, and no pane clips it. -->
<div
  bind:this={menu}
  id={menuId}
  popover="auto"
  role="listbox"
  tabindex="-1"
  aria-label="Category"
  class="fixed top-[anchor(bottom)] right-auto bottom-auto left-[anchor(left)] m-0 mt-1 w-[anchor-size(width)] flex-col overflow-y-auto rounded-lg border border-line-strong bg-surface-raised p-1 text-xs text-ink shadow-lg open:flex"
  style:position-anchor="--{menuId}"
  onbeforetoggle={fit}
  ontoggle={focusChosen}
  onkeydown={moveByKey}
>
  {@render option(null, 'All categories', null, ALL_CATEGORIES_ITEM_ID)}
  {#each categories as { id, name, count, iconItemId } (id)}
    {@render option(id, name, count, iconItemId)}
  {/each}
</div>
