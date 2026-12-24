<script lang="ts">
  import type { HuntEntryAnswer, TeamHunt } from '@shared/views/HuntEntry';
  import NoticeCard from './NoticeCard.svelte';

  interface Props {
    team: TeamHunt;
    /** The hunt and its difficulty, named. */
    huntName: string;
    characterName: string;
    raisedAt: number;
    onAnswer: (answer: HuntEntryAnswer) => void;
  }

  let { team, huntName, characterName, raisedAt, onAnswer }: Props = $props();

  const acceptedCount = $derived(team.members.filter(({ hasAccepted }) => hasAccepted).length);
  const isAgreed = $derived(acceptedCount === team.members.length);
  const actions = $derived.by(() => {
    if (team.canAnswer)
      return [
        { label: 'Accept', isMain: true, onClick: () => onAnswer('accept-hunt') },
        {
          label: 'Decline',
          title: 'The hunt is cancelled for the whole party',
          onClick: () => onAnswer('decline-hunt'),
        },
      ];
    if (!team.isLeader) return [];

    const label = team.isChange ? 'Cancel the change' : 'Cancel the hunt';

    return [{ label, onClick: () => onAnswer('cancel-hunt') }];
  });
</script>

<NoticeCard title={team.isChange ? 'Change of hunt' : 'Party hunt'} {characterName} {raisedAt} {actions}>
  <p>
    {#if team.canAnswer}
      {team.leaderName} {team.isChange ? 'wants to move the party to' : 'is starting'}
      <strong>{huntName}</strong>. Join?
    {:else if isAgreed}
      Gathering at the mystic flame for <strong>{huntName}</strong>.
    {:else}
      <strong>{huntName}</strong>: {acceptedCount} of {team.members.length} accepted.
    {/if}
  </p>
  <ul class="flex flex-col gap-0.5 text-xs">
    {#each team.members as { name, level, isLeader, hasAccepted, hasArrived } (name)}
      <li class="flex items-baseline justify-between gap-3">
        <span class="min-w-0 truncate">
          {name} <span class="text-ink-muted">{level}{isLeader ? ' · leader' : ''}</span>
        </span>
        <span class={['flex-none', hasAccepted ? 'text-gain' : 'text-ink-muted']}>
          {hasArrived ? 'At the flame' : hasAccepted ? 'Accepted' : 'Deciding…'}
        </span>
      </li>
    {/each}
  </ul>
</NoticeCard>
