<script lang="ts">
  import { BUTTON } from '@renderer/screens/guild/classes';
  import type { GuildClicks } from '@renderer/screens/guild/guildPrompt';
  import type { GuildSummary } from '@shared/views/Guild';

  interface Props {
    guild: GuildSummary;
    clicks: GuildClicks;
  }

  let { guild, clicks }: Props = $props();

  const NAME_MAX_LENGTH = 40;

  const freeSlots = $derived(Math.max(0, guild.memberCap - guild.members.length));

  function askInvite(): void {
    clicks.ask({
      title: 'Invite member',
      hint: `The character receives an invitation to ${guild.name}. Free slots: ${freeSlots}.`,
      confirmLabel: 'Invite',
      field: { label: 'Character name…', maxLength: NAME_MAX_LENGTH },
      toAction: (name) => ({ type: 'invite', name }),
    });
  }
</script>

{#if guild.can.invite}
  <button
    type="button"
    class={BUTTON}
    disabled={freeSlots === 0}
    title={freeSlots === 0 ? 'The guild has no free member slot' : `Free slots: ${freeSlots}`}
    aria-haspopup="dialog"
    onclick={askInvite}
  >
    Invite member
  </button>
{/if}
