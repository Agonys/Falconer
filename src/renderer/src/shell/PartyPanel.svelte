<script lang="ts">
  import ChevronUp from '@lucide/svelte/icons/chevron-up';
  import { healthColor } from './healthColor';
  import VitalBar from './VitalBar.svelte';
  import { abbreviateVocation } from './vocations';
  import { workspace } from './workspace.svelte';

  interface Props {
    expanded: boolean;
  }

  let { expanded }: Props = $props();

  let isListOpen = $state(true);

  // Stands in for the game's party list: its order doesn't follow the tiles.
  const members = $derived(
    [...workspace.characters].sort((first, second) => first.id.localeCompare(second.id)),
  );
</script>

<section class="party" aria-label="Party">
  {#if expanded}
    <button
      type="button"
      class="header"
      aria-expanded={isListOpen}
      title={isListOpen ? 'Hide party' : 'Show party'}
      onclick={() => {
        isListOpen = !isListOpen;
      }}
    >
      <span class="title">Party</span>
      <span class="count">{members.length} members</span>
      <span class="chevron" class:closed={!isListOpen}>
        <ChevronUp size={16} aria-hidden="true" />
      </span>
    </button>
  {:else}
    <hr class="divider" />
  {/if}

  {#if !expanded || isListOpen}
    <ul class="members">
      {#each members as member (member.id)}
        {#if expanded}
          <li class="member">
            <div class="heading">
              <span class="name" class:focused={member.id === workspace.focusedCharacter?.id}>
                {member.name}
              </span>
              <span class="vocation" title={member.vocation}>
                {abbreviateVocation(member.vocation)}
              </span>
              {#if member.isPartyLeader}
                <span class="leader" title="Party leader">
                  <svg class="crown" viewBox="0 0 16 12" aria-hidden="true">
                    <path d="M1 3l3.5 3L8 1l3.5 5L15 3l-1.5 8h-11z" />
                  </svg>
                </span>
              {/if}
              <span class="level">
                <span class="level-label">Level</span>
                {member.level}
              </span>
            </div>
            <div class="vitals">
              <VitalBar
                percent={member.healthPercent}
                color={healthColor(member.healthPercent)}
                label="Health"
              />
              <VitalBar percent={member.manaPercent} color="var(--mana)" label="Mana" fromRight />
            </div>
            <div class="details">
              <span class="health" style:color={healthColor(member.healthPercent)}>
                {member.healthPercent}% hp
              </span>
              <span class="mana">{member.manaPercent}% mana</span>
            </div>
          </li>
        {:else}
          <li class="member compact" title={member.name}>
            <VitalBar
                percent={member.healthPercent}
                color={healthColor(member.healthPercent)}
                label="Health"
              />
            <VitalBar percent={member.manaPercent} color="var(--mana)" label="Mana" />
          </li>
        {/if}
      {/each}
    </ul>
  {/if}
</section>

<style>
  .party {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-bottom: 6px;
  }

  .header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 8px -6px 0;
    padding: 9px 10px;
    border: 0;
    border-block: 1px solid var(--border);
    background: color-mix(in srgb, var(--surface-raised) 55%, var(--surface-sunken));
    text-align: left;
  }

  .header:hover {
    background: color-mix(in srgb, var(--surface-raised) 80%, var(--surface-sunken));
  }

  .title {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ink-muted);
  }

  .count {
    margin-left: auto;
    font-size: 12px;
    color: var(--ink-muted);
  }

  .chevron {
    display: flex;
    color: var(--ink-muted);
    transition: transform 120ms;
  }

  .chevron.closed {
    transform: rotate(180deg);
  }

  .divider {
    width: 100%;
    margin: 6px 0;
    border: 0;
    border-top: 1px solid var(--border);
  }

  .members {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .member {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px 6px;
  }

  .member + .member {
    border-top: 1px solid var(--border);
  }

  .member.compact {
    --vital-bar-height: 5px;
    gap: 2px;
    padding: 5px 4px;
  }

  .heading {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .name {
    overflow: hidden;
    font-weight: 700;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .name.focused {
    color: var(--focus);
  }

  .vocation {
    flex: none;
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-muted);
  }

  .leader {
    display: flex;
  }

  .crown {
    width: 15px;
    height: 11px;
    fill: var(--focus);
  }

  .level {
    flex: none;
    margin-left: auto;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .level-label {
    font-size: 12px;
    font-weight: 400;
    color: var(--ink-muted);
  }

  .vitals {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }

  .details {
    display: flex;
    justify-content: space-between;
    gap: 6px;
    min-width: 0;
    font-size: 12px;
    color: var(--ink-muted);
    font-variant-numeric: tabular-nums;
  }

  .mana {
    color: var(--mana);
  }
</style>
