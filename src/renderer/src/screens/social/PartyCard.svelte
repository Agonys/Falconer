<script lang="ts">
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import type { PartyAction, PartyCard } from '@shared/views/Social';
  import PartyMemberRow from './PartyMemberRow.svelte';

  interface Props {
    /** null: not in a party. */
    party: PartyCard | null;
    /** The server's reason for refusing this card's last click. */
    refusal: string | null;
    onAction: (action: PartyAction) => void;
  }

  let { party, refusal, onAction }: Props = $props();

  const BUTTON =
    'min-h-8 flex-1 rounded-md border border-line-strong px-3 text-xs hover:border-focus';

  const costs = $derived(party?.costs);
  const summary = $derived.by(() => {
    if (!party) return '';

    const count = party.members.length;

    return `${count} ${count === 1 ? 'member' : 'members'}`;
  });
</script>

<!-- Only as tall as its content; in a short pane the members scroll, the buttons stay. -->
<section
  class="flex max-h-full min-h-0 flex-col gap-2 rounded-lg border border-line bg-surface-raised p-3 @max-[520px]:p-2"
  aria-label="Party"
>
  <header class="flex items-baseline justify-between gap-2">
    <h4 class="text-sm font-bold">Party</h4>
    <span class="text-xs text-ink-muted tabular-nums">{summary}</span>
  </header>

  {#if refusal}
    <p class="text-xs text-loss" role="alert">{refusal}</p>
  {/if}

  {#if !party || !costs}
    <p class="text-xs text-ink-muted">
      You're not in a party. Invite an online friend from the Friends list.
    </p>
  {:else}
    <ul class="min-h-8 overflow-auto">
      {#each party.members as member (member.id)}
        <PartyMemberRow
          {member}
          canManage={party.isLeader}
          isInHunt={costs.isInHunt}
          kickVote={party.kickVote}
          onPromote={() => onAction({ type: 'party-promote', targetId: member.id })}
          onKick={() => onAction({ type: 'party-kick', targetId: member.id })}
        />
      {/each}
    </ul>

    {#if costs.waitingFor}
      <p class="border-t border-line pt-2 text-xs text-ink-muted" role="status">
        {costs.waitingFor === 'stopping' ? 'Stop sharing costs' : 'Shared costs'}: waiting for the
        party…
      </p>
    {/if}
    {#if costs.isShared}
      <dl class="flex flex-col gap-0.5 border-t border-line pt-2 text-xs tabular-nums">
        {#if costs.averageGold === null}
          <div class="text-ink-muted">Shared costs on: nothing spent yet</div>
        {:else}
          <div class="flex justify-between gap-2">
            <dt class="text-ink-muted">Average spend</dt>
            <dd>{formatGoldAmount(costs.averageGold)} gp</dd>
          </div>
          <div class="flex justify-between gap-2 font-semibold">
            {#if costs.ownGold > 0}
              <dt>You pay</dt>
              <dd class="text-loss">{formatGoldAmount(costs.ownGold)} gp</dd>
            {:else if costs.ownGold < 0}
              <dt>You receive</dt>
              <dd class="text-gain">{formatGoldAmount(-costs.ownGold)} gp</dd>
            {:else}
              <dt>Your part</dt>
              <dd>even</dd>
            {/if}
          </div>
        {/if}
      </dl>
    {/if}

    <div class="flex flex-wrap gap-2">
      {#if !party.isLeader}
        <button
          type="button"
          class={BUTTON}
          title="Accept every proposal of the leader's without being asked: hunts, changes of hunt, boss and quest rooms, shared costs"
          onclick={() =>
            onAction({ type: 'party-follow-leader', isOn: !party.isFollowingLeader })}
        >
          {party.isFollowingLeader ? 'Stop accepting all' : 'Accept all leader proposals'}
        </button>
      {:else if !costs.waitingFor}
        <button
          type="button"
          class={BUTTON}
          title={costs.isShared && costs.isInHunt
            ? "Stopping mid-hunt takes everyone's yes"
            : null}
          onclick={() =>
            onAction({ type: costs.isShared ? 'party-stop-costs' : 'party-share-costs' })}
        >
          {costs.isShared ? 'Stop sharing costs' : 'Share hunt costs'}
        </button>
      {/if}
      <button type="button" class={BUTTON} onclick={() => onAction({ type: 'party-leave' })}>
        Leave party
      </button>
    </div>
  {/if}
</section>
