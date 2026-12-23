<script lang="ts">
  import Crown from '@lucide/svelte/icons/crown';
  import type { GuildSummary } from '@shared/views/Guild';
  import { BUTTON } from './classes';
  import { formatCount } from './formatCount';
  import { formatTier } from './formatTier';
  import type { GuildClicks } from './guildPrompt';

  interface Props {
    guild: GuildSummary;
    clicks: GuildClicks;
  }

  let { guild, clicks }: Props = $props();

  const GOLD_MAX_LENGTH = 15;

  /** The guild's own line, else what it tells applicants, as the game does. */
  const line = $derived(guild.motd || guild.recruitment.note);

  function askDeposit(): void {
    clicks.ask({
      title: 'Deposit gold in the guild bank',
      hint: 'Any amount. The gold is the guild’s from here on: it is never withdrawn.',
      confirmLabel: 'Deposit',
      field: { label: 'Gold amount…', isAmount: true, maxLength: GOLD_MAX_LENGTH },
      toAction: (amount) => ({ type: 'deposit-gold', amount: Number(amount) }),
    });
  }
</script>

<header class="flex flex-wrap items-center gap-x-6 gap-y-2">
  <div class="min-w-0 flex-1 basis-48">
    <h4 class="truncate text-lg font-bold">{guild.name}</h4>
    <p class="flex items-center gap-1.5 text-xs text-ink-muted">
      <span class="flex-none">Tier {formatTier(guild.tier)}</span>
      <span aria-hidden="true">·</span>
      <span class="truncate" title="Your rank">{guild.rankTitles[guild.rankLevel] ?? ''}</span>
      {#if guild.isLeader}
        <Crown class="flex-none text-gold" size={13} aria-label="You lead the guild" />
      {/if}
    </p>
    {#if line}
      <p class="truncate text-xs" title={line}>{line}</p>
    {/if}
  </div>

  {#if guild.bonusPercent !== null}
    <p class="text-right" title="Each member adds experience for everyone, online or not.">
      <strong class="text-lg text-gold tabular-nums">
        +{Number(guild.bonusPercent.toFixed(1))}%
      </strong>
      <span class="block text-xs text-ink-muted">experience</span>
    </p>
  {/if}

  <div class="flex items-center gap-3">
    <p class="text-right">
      <strong class="text-lg text-gold tabular-nums">{formatCount(guild.bankGold)}</strong>
      <span class="block text-xs text-ink-muted">gold in the bank</span>
    </p>
    <button type="button" class={BUTTON} aria-haspopup="dialog" onclick={askDeposit}>
      Deposit
    </button>
  </div>
</header>
