<script lang="ts">
  import LogOut from '@lucide/svelte/icons/log-out';
  import { leaveRequests } from '@renderer/stores/leaveRequests.svelte';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';

  interface Props {
    slotId: string;
    character: Character;
  }

  let { slotId, character }: Props = $props();

  const names = $derived(workspace.getSlot(slotId).characterNames);
  const isInGame = $derived(ownConnections.statuses[slotId]?.state === 'in-game');

  /** Only asks: the pane's dialog warns first, and the list shows who is played until then. */
  function pick(select: HTMLSelectElement): void {
    const name = select.value;
    select.value = character.name;
    if (name !== character.name) leaveRequests.ask(slotId, { type: 'switch', name });
  }
</script>

<div class="flex items-center gap-2 text-xs">
  {#if names.some((name) => name !== character.name)}
    <select
      class="min-w-0 flex-1 rounded-md border border-line-strong bg-surface py-1"
      aria-label="Switch character"
      title="Another character of this account"
      value={character.name}
      onchange={(event) => pick(event.currentTarget)}
    >
      {#if !names.includes(character.name)}
        <option value={character.name}>{character.name}</option>
      {/if}
      {#each names as name (name)}
        <option value={name}>{name}</option>
      {/each}
    </select>
  {/if}
  <button
    type="button"
    class="ml-auto flex min-h-7 flex-none items-center gap-1.5 rounded-md border border-loss px-2 font-semibold text-loss hover:bg-loss/10 disabled:border-line disabled:text-ink-muted"
    title={isInGame ? `Log ${character.name} out of the game` : 'Not connected to the game'}
    disabled={!isInGame}
    onclick={() => leaveRequests.ask(slotId, { type: 'logout' })}
  >
    <LogOut size={14} aria-hidden="true" />Log out
  </button>
</div>
