<script lang="ts">
  import ChatBox from '@renderer/components/ChatBox.svelte';
  import type { GuildView } from '@shared/views/Guild';
  import { BUTTON } from './classes';
  import type { GuildClicks } from './guildPrompt';

  interface Props {
    /** null: not asked for, or not here yet. */
    lines: GuildView['chat'];
    clicks: GuildClicks;
  }

  let { lines, clicks }: Props = $props();

  /** The game's own limit for a line. */
  const MAX_LENGTH = 160;
  /** By rank level: member, vice-leader, leader. */
  const RANK_CLASSES = ['text-ink-muted', 'text-focus', 'text-gold'];

  function formatWhen(at: number): string {
    const date = new Date(at);
    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (date.toDateString() === new Date().toDateString()) return time;

    return `${date.toLocaleDateString([], { day: '2-digit', month: '2-digit' })} ${time}`;
  }
</script>

{#if lines}
  <ChatBox
    {lines}
    label="Guild chat"
    emptyText="Nobody has said anything yet."
    placeholder="Say something to the guild"
    maxLength={MAX_LENGTH}
    onSay={(text) => clicks.send({ type: 'say', text })}
  >
    {#snippet line(said: NonNullable<GuildView['chat']>[number])}
      <time class="mr-1.5 text-xs text-ink-muted tabular-nums">{formatWhen(said.at)}</time>
      <strong class={RANK_CLASSES[said.rankLevel] ?? RANK_CLASSES[0]}>{said.author}:</strong>
      {said.text}
    {/snippet}
  </ChatBox>
{:else}
  <div class="flex flex-1 items-start gap-3 text-xs text-ink-muted">
    <p class="py-2">Waiting for the guild's chat…</p>
    <button type="button" class={BUTTON} onclick={() => clicks.send({ type: 'read-chat' })}>
      Ask again
    </button>
  </div>
{/if}
