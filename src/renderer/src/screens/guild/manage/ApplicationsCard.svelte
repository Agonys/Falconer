<script lang="ts">
  import { CARD } from '@renderer/screens/guild/classes';
  import type { GuildClicks } from '@renderer/screens/guild/guildPrompt';
  import type { GuildRecruitment, GuildSummary } from '@shared/views/Guild';
  import ApplicationRow from './ApplicationRow.svelte';
  import RecruitmentRules from './RecruitmentRules.svelte';
  import SwitchButton from './SwitchButton.svelte';

  interface Props {
    guild: GuildSummary;
    now: number;
    clicks: GuildClicks;
  }

  let { guild, now, clicks }: Props = $props();

  const recruitment = $derived(guild.recruitment);
  const isFull = $derived(guild.members.length >= guild.memberCap);

  function save(change: Partial<GuildRecruitment>): void {
    clicks.send({ type: 'set-recruitment', recruitment: { ...recruitment, ...change } });
  }
</script>

<section class="flex flex-col gap-2 {CARD}" aria-label="Applications">
  <header class="flex items-center justify-between gap-2">
    <h5 class="text-sm font-bold">Applications</h5>
    <SwitchButton
      label="Applications"
      isOn={recruitment.isOpen}
      isDisabled={!guild.can.setRecruitment}
      title={guild.can.setRecruitment ? undefined : 'Only the leader opens or closes them'}
      onToggle={() => save({ isOpen: !recruitment.isOpen })}
    />
  </header>

  {#if !recruitment.isOpen}
    <p class="text-xs text-ink-muted">Closed: players join only by invitation.</p>
  {/if}
  {#if isFull && guild.applications.length > 0}
    <p class="text-xs text-loss">The guild is full: free a slot before accepting anyone.</p>
  {/if}

  {#if guild.applications.length > 0}
    <ul>
      {#each guild.applications as application (application.name)}
        <ApplicationRow
          {application}
          {now}
          onAnswer={(isAccepted) =>
            clicks.send({ type: 'answer-application', name: application.name, isAccepted })}
        />
      {/each}
    </ul>
  {:else if recruitment.isOpen}
    <p class="text-xs text-ink-muted">No applications waiting.</p>
  {/if}

  {#if recruitment.isOpen}
    <RecruitmentRules {recruitment} canEdit={guild.can.setRecruitment} onSave={save} />
  {/if}
</section>
