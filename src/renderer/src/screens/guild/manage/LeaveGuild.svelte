<script lang="ts">
  import { CARD, DANGER_BUTTON } from '@renderer/screens/guild/classes';
  import type { GuildClicks } from '@renderer/screens/guild/guildPrompt';
  import type { GuildSummary } from '@shared/views/Guild';

  interface Props {
    guild: GuildSummary;
    clicks: GuildClicks;
  }

  let { guild, clicks }: Props = $props();

  /** The leader alone in it: nobody can take over, so it is disbanded. */
  const isDisbanding = $derived(guild.isLeader && guild.heirName === null);
  const label = $derived(isDisbanding ? 'Disband guild' : 'Leave guild');

  function askLeave(): void {
    const heirLine = guild.isLeader ? `\n${guild.heirName} becomes the new leader.` : '';
    clicks.ask({
      title: label,
      hint: `You leave ${guild.name} and lose every guild benefit. You can only come back if someone invites you.${heirLine}`,
      confirmLabel: label,
      isDanger: true,
      toAction: () => ({ type: 'leave' }),
    });
  }

  function askDisband(): void {
    const { name } = guild;
    clicks.ask({
      title: label,
      hint: `The guild, its roster, its ranks and its bank are gone for good. Type ${name} to confirm.`,
      confirmLabel: label,
      isDanger: true,
      field: { label: 'Guild name', required: name, maxLength: name.length },
      toAction: () => ({ type: 'disband' }),
    });
  }
</script>

<section class="flex items-center justify-between gap-3 {CARD}" aria-label={label}>
  <p class="text-xs text-ink-muted">
    {#if isDisbanding}
      You are alone in the guild: leaving it ends it, with its bank and history.
    {:else if guild.isLeader}
      If you leave, {guild.heirName} becomes the leader.
    {:else}
      You lose every guild benefit, and only come back by invitation.
    {/if}
  </p>
  <button
    type="button"
    class={DANGER_BUTTON}
    aria-haspopup="dialog"
    onclick={isDisbanding ? askDisband : askLeave}
  >
    {label}…
  </button>
</section>
