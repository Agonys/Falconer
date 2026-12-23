<script lang="ts">
  import { BUTTON, CARD } from '@renderer/screens/guild/classes';
  import { formatAgo } from '@renderer/screens/guild/formatAgo';
  import type { GuildClicks } from '@renderer/screens/guild/guildPrompt';
  import type { GuildView } from '@shared/views/Guild';

  interface Props {
    /** null: not here yet. */
    log: GuildView['log'];
    now: number;
    clicks: GuildClicks;
  }

  let { log, now, clicks }: Props = $props();
</script>

<!-- The game sends it only when asked: a click on the tab, or on Refresh. -->
<section class="flex max-h-[28rem] min-w-0 flex-col gap-2 {CARD}" aria-label="History">
  <header class="flex items-center justify-between gap-2">
    <h5 class="text-sm font-bold">History</h5>
    <button type="button" class={BUTTON} onclick={() => clicks.send({ type: 'read-log' })}>
      Refresh
    </button>
  </header>
  <ol class="min-h-0 overflow-auto text-xs">
    {#each log ?? [] as { at, text }, index (index)}
      <li class="flex gap-3 border-t border-line py-1.5 first:border-t-0">
        <time
          class="w-14 flex-none text-right text-ink-muted tabular-nums"
          title={new Date(at).toLocaleString()}
        >
          {formatAgo(at, now)}
        </time>
        <span class="min-w-0 wrap-anywhere">{text}</span>
      </li>
    {:else}
      <li class="text-ink-muted">
        {log ? 'Nothing has happened yet.' : "Waiting for the guild's history…"}
      </li>
    {/each}
  </ol>
</section>
