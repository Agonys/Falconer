<script lang="ts">
  import ChevronUp from '@lucide/svelte/icons/chevron-up';
  import VitalBar from '@renderer/components/VitalBar.svelte';
  import { healthColor } from '@renderer/game/healthColor';
  import { abbreviateVocation } from '@renderer/game/vocations';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { ManaShield } from '@shared/views/GameViewCharacter';

  interface Props {
    expanded: boolean;
  }

  let { expanded }: Props = $props();

  let isListOpen = $state(true);

  // The game's party list, in the game's order (not the tiles').
  const members = $derived(workspace.partyMembers);

  // A shield runs out by itself, without a message saying so.
  let now = $state(Date.now());
  $effect(() => {
    const timer = setInterval(() => {
      now = Date.now();
    }, 1000);

    return () => clearInterval(timer);
  });

  function shieldPercent(shield: ManaShield | null): number | null {
    return shield && shield.endsAt > now ? shield.percent : null;
  }
</script>

<section class="flex flex-col gap-2.5 pb-1.5" aria-label="Party">
  {#if expanded}
    <!-- Full rail width: the negative margin cancels the rail's side padding. -->
    <button
      type="button"
      class="-mx-1.5 mt-2 flex items-center gap-2 border-y border-line bg-surface-header px-2.5 py-[9px] text-left hover:bg-surface-header-hover"
      aria-expanded={isListOpen}
      title={isListOpen ? 'Hide party' : 'Show party'}
      onclick={() => {
        isListOpen = !isListOpen;
      }}
    >
      <span class="text-[11px] font-bold tracking-[0.06em] text-ink-muted uppercase">Party</span>
      <span class="ml-auto text-xs text-ink-muted">{members.length} {members.length === 1 ? 'member' : 'members'}</span>
      <span
        class={['flex text-ink-muted transition-transform duration-120', !isListOpen && 'rotate-180']}
      >
        <ChevronUp size={16} aria-hidden="true" />
      </span>
    </button>
  {:else}
    <hr class="my-1.5 w-full border-line" />
  {/if}

  {#if !expanded || isListOpen}
    <ul class="flex flex-col">
      {#each members as member (member.id)}
        {#if expanded}
          <li class="flex flex-col gap-1.5 px-1.5 py-2.5 not-first:border-t not-first:border-line">
            <div class="flex min-w-0 items-center gap-1.5">
              <span
                class={[
                  'truncate font-bold',
                  member.isFocused && 'text-focus',
                ]}
              >
                {member.name}
              </span>
              <span class="flex-none text-xs font-semibold text-ink-muted" title={member.vocation}>
                {abbreviateVocation(member.vocation)}
              </span>
              {#if member.isLeader}
                <span class="flex" title="Party leader">
                  <svg class="h-[11px] w-[15px] fill-focus" viewBox="0 0 16 12" aria-hidden="true">
                    <path d="M1 3l3.5 3L8 1l3.5 5L15 3l-1.5 8h-11z" />
                  </svg>
                </span>
              {/if}
              <span class="ml-auto flex-none font-bold tabular-nums">
                <span class="text-xs font-normal text-ink-muted">Level</span>
                {member.level}
              </span>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              <VitalBar
                percent={member.healthPercent}
                color={healthColor(member.healthPercent)}
                label="Health"
              />
              <VitalBar
                percent={member.manaPercent}
                color="var(--color-mana)"
                label="Mana"
                fromRight
                shieldPercent={shieldPercent(member.manaShield)}
              />
            </div>
            <div class="flex min-w-0 justify-between gap-1.5 text-xs text-ink-muted tabular-nums">
              <span style:color={healthColor(member.healthPercent)}>
                {member.healthPercent}% hp
              </span>
              <span class="text-mana">{member.manaPercent}% mana</span>
            </div>
          </li>
        {:else}
          <li class="flex flex-col gap-0.5 px-1 py-[5px]" title={member.name}>
            <VitalBar
              percent={member.healthPercent}
              color={healthColor(member.healthPercent)}
              label="Health"
              thin
            />
            <VitalBar
              percent={member.manaPercent}
              color="var(--color-mana)"
              label="Mana"
              thin
              shieldPercent={shieldPercent(member.manaShield)}
            />
          </li>
        {/if}
      {/each}
    </ul>
  {/if}
</section>
