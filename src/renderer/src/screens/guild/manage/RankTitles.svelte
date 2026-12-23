<script lang="ts">
  import { BUTTON, CARD, INPUT } from '@renderer/screens/guild/classes';
  import type { GuildClicks } from '@renderer/screens/guild/guildPrompt';
  import type { GuildSummary } from '@shared/views/Guild';

  interface Props {
    guild: GuildSummary;
    clicks: GuildClicks;
  }

  let { guild, clicks }: Props = $props();

  const TITLE_MAX_LENGTH = 32;
  /** By rank level, as the game names them until the guild does. */
  const RANK_NAMES = ['Member', 'Vice-leader', 'Leader'];

  /** Half-typed titles, by rank level. */
  let typed = $state<Record<number, string>>({});

  const ranks = $derived(
    guild.rankTitles
      .map((title, rankLevel) => ({
        title,
        rankLevel,
        count: guild.members.filter((member) => member.rankLevel === rankLevel).length,
      }))
      .toReversed(),
  );

  function rename(event: SubmitEvent, rankLevel: number): void {
    event.preventDefault();
    const title = typed[rankLevel]?.trim();
    if (!title) return;

    typed[rankLevel] = '';
    clicks.send({ type: 'rename-rank', rankLevel, title });
  }
</script>

<section class="flex flex-col gap-2 {CARD}" aria-label="Rank titles">
  <h5 class="text-sm font-bold">Rank titles</h5>
  <ul class="flex flex-col gap-2">
    {#each ranks as { title, rankLevel, count } (rankLevel)}
      <li class="flex flex-wrap items-center gap-2">
        <div class="min-w-0 flex-1 basis-32">
          <p class="truncate text-sm font-semibold" {title}>{title}</p>
          <p class="text-xs text-ink-muted tabular-nums">
            {RANK_NAMES[rankLevel] ?? `Rank ${rankLevel}`} · {count}
          </p>
        </div>
        {#if guild.can.renameRanks}
          <form
            class="flex min-w-0 flex-1 basis-48 gap-2"
            autocomplete="off"
            onsubmit={(event) => rename(event, rankLevel)}
          >
            <input
              type="text"
              class="flex-1 {INPUT}"
              placeholder="New title"
              aria-label="New title for {title}"
              maxlength={TITLE_MAX_LENGTH}
              bind:value={typed[rankLevel]}
            />
            <button type="submit" class={BUTTON} disabled={!typed[rankLevel]?.trim()}>
              Rename
            </button>
          </form>
        {/if}
      </li>
    {/each}
  </ul>
</section>
