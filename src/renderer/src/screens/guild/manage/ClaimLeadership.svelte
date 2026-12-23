<script lang="ts">
  import { BUTTON, CARD } from '@renderer/screens/guild/classes';
  import type { GuildClicks } from '@renderer/screens/guild/guildPrompt';
  import type { GuildSummary } from '@shared/views/Guild';

  interface Props {
    guild: GuildSummary;
    now: number;
    clicks: GuildClicks;
  }

  let { guild, now, clicks }: Props = $props();

  const DAY_MS = 86_400_000;
  const LEADER_RANK = 2;

  const leaderName = $derived(
    guild.members.find((member) => member.rankLevel === LEADER_RANK)?.name ?? 'The leader',
  );
  const days = $derived(Math.floor((now - (guild.leaderAwaySince ?? now)) / DAY_MS));

  function askClaim(): void {
    clicks.ask({
      title: 'Claim leadership',
      hint: `You become the leader of ${guild.name}. ${leaderName} becomes a vice-leader.`,
      confirmLabel: 'Claim leadership',
      toAction: () => ({ type: 'claim-leadership' }),
    });
  }
</script>

<section class="flex flex-col items-start gap-2 {CARD}" aria-label="Claim leadership">
  <h5 class="text-sm font-bold">Claim leadership</h5>
  <p class="text-xs text-ink-muted">
    {leaderName} has not played for {days} days. As the guild's highest rank you can take the lead;
    {leaderName} stays as a vice-leader.
  </p>
  <button type="button" class={BUTTON} aria-haspopup="dialog" onclick={askClaim}>
    Claim leadership…
  </button>
</section>
