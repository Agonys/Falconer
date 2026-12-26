<script lang="ts">
  import { huntEntryClicks } from '@renderer/clicks/huntEntryClicks';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import type { HuntChoice, HuntEntryAnswer } from '@shared/views/HuntEntry';
  import BossNotices from './BossNotices.svelte';
  import LeavingNotice from './LeavingNotice.svelte';
  import NoticeCard from './NoticeCard.svelte';
  import PartyQuestionNotice from './PartyQuestionNotice.svelte';
  import TeamHuntNotice from './TeamHuntNotice.svelte';

  interface Props {
    slotId: string;
    characterName: string;
    isOffScreen: boolean;
  }

  let { slotId, characterName, isOffScreen }: Props = $props();

  const view = $derived(ownViews.get(slotId, 'huntEntry'));
  /** Off screen, a member only shows what it is asked: the leader's card tells the rest. */
  const isQuestionsOnly = $derived(isOffScreen && view?.place.partyRole === 'member');

  function answer(given: HuntEntryAnswer): void {
    huntEntryClicks.answer(slotId, given);
  }

  function nameHunt({ huntId, tier }: HuntChoice): string {
    const hunt = ownViews.get(slotId, 'huntCatalog')?.find(({ id }) => id === huntId);
    if (!hunt) return huntId;

    const difficulty = hunt.tiers.find(({ index }) => index === tier)?.name;

    return difficulty ? `${hunt.name} · ${difficulty}` : hunt.name;
  }

  // For a window that loaded again: nothing is asked of the game.
  $effect(() => {
    if (!ownViews.get(slotId, 'huntEntry')) ownViews.load(slotId, 'huntEntry');
    if (!ownViews.get(slotId, 'huntCatalog')) ownViews.load(slotId, 'huntCatalog');
  });
</script>

<BossNotices {slotId} {characterName} />

{#if view?.partyInvite}
  {@const { fromName, members } = view.partyInvite}
  <NoticeCard
    title="Party invitation"
    {characterName}
    raisedAt={view.raisedAt.partyInvite}
    actions={[
      { label: 'Join', isMain: true, onClick: () => answer('accept-party') },
      {
        label: 'Join and accept all',
        title: `Join, and accept every proposal of ${fromName}'s from then on without being asked: hunts, changes of hunt, boss and quest rooms, shared costs`,
        onClick: () => answer('accept-party-and-proposals'),
      },
      { label: 'Decline', onClick: () => answer('decline-party') },
    ]}
  >
    <p><strong>{fromName}</strong> invites you to their party.</p>
    {#if members.length > 0}
      <p class="text-xs text-ink-muted">
        {members.map(({ name, level }) => `${name} ${level}`).join(', ')}
      </p>
    {/if}
  </NoticeCard>
{/if}

{#if view?.transferOffer}
  {@const { fromName } = view.transferOffer}
  <NoticeCard
    title="Party invitation"
    {characterName}
    raisedAt={view.raisedAt.transferOffer}
    actions={[
      { label: 'Join', isMain: true, onClick: () => answer('accept-transfer') },
      { label: 'Decline', onClick: () => answer('decline-transfer') },
    ]}
  >
    <p><strong>{fromName}</strong> is on another world and invites you to their party.</p>
    <p class="text-xs text-ink-muted">Accepting moves this character to their world.</p>
  </NoticeCard>
{/if}

{#if view?.costsOffer}
  {@const { kind, fromName, expiresAt } = view.costsOffer}
  <PartyQuestionNotice
    title={kind === 'off' ? 'Stop sharing costs?' : 'Hunt cost sharing'}
    question={kind === 'off'
      ? `${fromName} proposes to stop sharing hunt costs. The bill so far settles now and the hunt goes on.`
      : `${fromName} invites you to share hunt costs.`}
    {characterName}
    raisedAt={view.raisedAt.costsOffer}
    {expiresAt}
    onAccept={() => answer('accept-costs')}
    onDecline={() => answer('decline-costs')}
  />
{/if}

{#if view?.kickVote}
  {@const { targetName, fromName, expiresAt } = view.kickVote}
  <PartyQuestionNotice
    title="Vote to remove"
    question={`${fromName} called a vote to remove ${targetName} from the party.`}
    {characterName}
    raisedAt={view.raisedAt.kickVote}
    {expiresAt}
    onAccept={() => answer('accept-kick')}
    onDecline={() => answer('decline-kick')}
  />
{/if}

{#if view?.team && (view.team.canAnswer || !isQuestionsOnly)}
  <TeamHuntNotice
    team={view.team}
    huntName={nameHunt(view.team)}
    {characterName}
    raisedAt={view.raisedAt.team}
    onAnswer={answer}
  />
{:else if view?.walkingTo && !isQuestionsOnly}
  <NoticeCard
    title="Starting the hunt"
    {characterName}
    raisedAt={view.raisedAt.walkingTo}
    actions={view.place.partyRole === 'member'
      ? []
      : [{ label: 'Cancel the hunt', onClick: () => answer('cancel-hunt') }]}
  >
    <p>Walking to the mystic flame for <strong>{nameHunt(view.walkingTo)}</strong>.</p>
  </NoticeCard>
{:else if view?.leavingAt && !isQuestionsOnly}
  <LeavingNotice
      leavingAt={view.leavingAt}
      {characterName}
      raisedAt={view.raisedAt.leavingAt}
    />
{/if}

{#if view?.refusal && !isQuestionsOnly}
  <NoticeCard
    title="The hunt didn't start"
    {characterName}
    raisedAt={view.raisedAt.refusal}
    actions={[{ label: 'Dismiss', onClick: () => answer('dismiss-refusal') }]}
  >
    <p>{view.refusal}</p>
  </NoticeCard>
{/if}
