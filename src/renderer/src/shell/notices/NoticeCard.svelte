<script lang="ts">
  import { clockTime } from '@shared/time/clockTime';
  import type { Snippet } from 'svelte';

  interface Action {
    label: string;
    isMain?: boolean;
    title?: string;
    onClick: () => void;
  }

  interface Props {
    title: string;
    /** Whose notice it is: one pane can show several characters'. */
    characterName: string;
    /** When it was raised, in ms since 1970. */
    raisedAt: number;
    actions?: Action[];
    /** A card that goes on a click anywhere on it. */
    onDismiss?: () => void;
    children: Snippet;
  }

  let { title, characterName, raisedAt, actions = [], onDismiss, children }: Props = $props();
</script>

<section
  class={[
    'pointer-events-auto relative flex shrink-0 flex-col gap-2 rounded-lg border border-line-strong bg-surface-raised p-3 text-sm shadow-lg',
    onDismiss && 'hover:border-focus',
  ]}
  aria-label="{title}, {characterName}"
>
  <header class="flex items-baseline justify-between gap-3">
    <h4 class="font-semibold">{title}</h4>
    <span class="flex min-w-0 items-baseline gap-2 text-xs text-ink-muted">
      <span class="truncate">{characterName}</span>
      <time class="flex-none tabular-nums">{clockTime(new Date(raisedAt))}</time>
    </span>
  </header>
  {@render children()}
  {#if actions.length > 0}
    <div class="flex flex-wrap gap-1.5">
      {#each actions as { label, isMain, title: hint, onClick } (label)}
        <button
          type="button"
          class={[
            'min-h-8 rounded-md border px-3 text-xs hover:border-focus',
            isMain ? 'border-focus bg-focus/15' : 'border-line-strong',
          ]}
          title={hint}
          onclick={onClick}
        >
          {label}
        </button>
      {/each}
    </div>
  {/if}
  {#if onDismiss}
    <button
      type="button"
      class="absolute inset-0 cursor-pointer rounded-lg"
      aria-label="Dismiss"
      onclick={onDismiss}
    ></button>
  {/if}
</section>
