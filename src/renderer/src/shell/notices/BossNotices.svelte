<script lang="ts">
  import { describeRoomStart } from '@renderer/screens/adventures/describeRoomStart';
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import type { BossNoticeAnswer } from '@shared/views/DailyBosses';
  import { describeStartChange } from './describeStartChange';
  import NoticeCard from './NoticeCard.svelte';
  import PartyQuestionNotice from './PartyQuestionNotice.svelte';

  interface Props {
    slotId: string;
    characterName: string;
  }

  let { slotId, characterName }: Props = $props();

  const entry = $derived(characterSheets.get(slotId)?.bossEntry ?? null);

  function answer(given: BossNoticeAnswer): void {
    adventurePages.answerNotice(slotId, given);
  }

  // For a window that loaded again: nothing is asked of the game.
  $effect(() => {
    if (!characterSheets.get(slotId)) characterSheets.load(slotId);
  });
</script>

{#if entry?.invite}
  {@const { bossName, fromName, expiresAt, raisedAt } = entry.invite}
  <PartyQuestionNotice
    title="Boss room invitation"
    question="{fromName} invites you to face {bossName}."
    {characterName}
    {raisedAt}
    {expiresAt}
    acceptLabel="Join"
    onAccept={() => answer('join-invite')}
    onDecline={() => answer('decline-invite')}
  />
{/if}

{#if entry?.startCall && entry.room}
  {#if entry.startCall.change}
    <NoticeCard
      title="The room changed"
      {characterName}
      raisedAt={entry.startCall.raisedAt}
      actions={[{ label: 'Dismiss', onClick: () => answer('dismiss-change') }]}
    >
      <p>{describeStartChange(entry.startCall.change)}</p>
    </NoticeCard>
  {:else}
    <NoticeCard
      title="Everyone is ready"
      {characterName}
      raisedAt={entry.startCall.raisedAt}
      actions={[
        { label: 'Start the fight', isMain: true, onClick: () => answer('start-fight') },
        { label: 'Cancel', onClick: () => answer('cancel-start') },
      ]}
    >
      <p>
        Your <strong>{entry.room.bossName}</strong> room is only waiting on you. Entering spends
        today's boss for everyone in it, and there is no walking back out.
      </p>
      {#each describeRoomStart(entry.room).warnings as warning (warning)}
        <p class="text-xs text-ink-muted">{warning}</p>
      {/each}
    </NoticeCard>
  {/if}
{/if}
