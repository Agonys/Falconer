<script lang="ts" generics="Line">
  import type { Snippet } from 'svelte';

  interface Props {
    lines: Line[];
    line: Snippet<[Line]>;
    /** What the list is called, and what stands in it with no line yet. */
    label: string;
    emptyText: string;
    placeholder: string;
    maxLength: number;
    onSay: (text: string) => void;
  }

  let { lines, line, label, emptyText, placeholder, maxLength, onSay }: Props = $props();

  /** Closer to the end than this, a new line is followed. */
  const FOLLOW_PX = 12;

  let list = $state<HTMLOListElement>();
  let text = $state('');
  let isFollowing = true;

  $effect(() => {
    if (lines && list && isFollowing) list.scrollTop = list.scrollHeight;
  });

  function followEnd(): void {
    if (!list) return;

    isFollowing = list.scrollTop + list.clientHeight >= list.scrollHeight - FOLLOW_PX;
  }

  function say(event: SubmitEvent): void {
    event.preventDefault();
    if (!text.trim()) return;

    isFollowing = true;
    onSay(text);
    text = '';
  }
</script>

<!-- A list that scrolls and its field, in the parent's column. -->
<ol
  bind:this={list}
  class="flex min-h-24 flex-1 flex-col gap-1 overflow-auto rounded-lg border border-line bg-surface-sunken p-3 text-sm select-text"
  role="log"
  aria-label={label}
  onscroll={followEnd}
>
  {#each lines as entry, index (index)}
    <li class="wrap-anywhere">{@render line(entry)}</li>
  {:else}
    <li class="text-xs text-ink-muted">{emptyText}</li>
  {/each}
</ol>

<!-- The pane's round Twitch button lies over the corner at its right. -->
<form class="mr-10 flex gap-2" autocomplete="off" onsubmit={say}>
  <input
    type="text"
    class="min-h-8 min-w-0 flex-1 rounded-md border border-line bg-surface-sunken px-2 text-xs"
    {placeholder}
    aria-label={placeholder}
    maxlength={maxLength}
    bind:value={text}
  />
  <button
    type="submit"
    class="min-h-8 flex-none rounded-md border border-line bg-surface px-3 text-xs font-semibold enabled:hover:border-focus disabled:text-ink-muted"
    disabled={!text.trim()}
  >
    Send
  </button>
</form>
