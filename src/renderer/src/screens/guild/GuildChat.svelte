<script lang="ts">
  import type { GuildView } from '@shared/views/Guild';
  import { BUTTON, INPUT } from './classes';
  import type { GuildClicks } from './guildPrompt';

  interface Props {
    /** null: not asked for, or not here yet. */
    lines: GuildView['chat'];
    clicks: GuildClicks;
  }

  let { lines, clicks }: Props = $props();

  /** The game's own limit for a line. */
  const MAX_LENGTH = 160;
  /** Closer to the end than this, a new line is followed. */
  const FOLLOW_PX = 12;
  /** By rank level: member, vice-leader, leader. */
  const RANK_CLASSES = ['text-ink-muted', 'text-focus', 'text-gold'];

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
    clicks.send({ type: 'say', text });
    text = '';
  }

  function formatWhen(at: number): string {
    const date = new Date(at);
    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (date.toDateString() === new Date().toDateString()) return time;

    return `${date.toLocaleDateString([], { day: '2-digit', month: '2-digit' })} ${time}`;
  }
</script>

{#if lines}
  <ol
    bind:this={list}
    class="flex min-h-24 flex-1 flex-col gap-1 overflow-auto rounded-lg border border-line bg-surface-sunken p-3 text-sm select-text"
    role="log"
    aria-label="Guild chat"
    onscroll={followEnd}
  >
    {#each lines as line, index (index)}
      <li class="wrap-anywhere">
        <time class="mr-1.5 text-xs text-ink-muted tabular-nums">{formatWhen(line.at)}</time>
        <strong class={RANK_CLASSES[line.rankLevel] ?? RANK_CLASSES[0]}>{line.author}:</strong>
        {line.text}
      </li>
    {:else}
      <li class="text-xs text-ink-muted">Nobody has said anything yet.</li>
    {/each}
  </ol>
{:else}
  <div class="flex flex-1 items-start gap-3 text-xs text-ink-muted">
    <p class="py-2">Waiting for the guild's chat…</p>
    <button type="button" class={BUTTON} onclick={() => clicks.send({ type: 'read-chat' })}>
      Ask again
    </button>
  </div>
{/if}

<!-- The pane's round Twitch button lies over the corner at its right. -->
<form class="mr-10 flex gap-2" autocomplete="off" onsubmit={say}>
  <input
    type="text"
    class="flex-1 {INPUT}"
    placeholder="Say something to the guild"
    aria-label="Say something to the guild"
    maxlength={MAX_LENGTH}
    bind:value={text}
  />
  <button type="submit" class={BUTTON} disabled={!text.trim()}>Send</button>
</form>
