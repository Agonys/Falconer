<script lang="ts">
  import { formatFreeIn } from '@renderer/screens/prey/formatPreyTime';
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { onMount } from 'svelte';
  import ExpeditionCard from './ExpeditionCard.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  /** The time left shows whole minutes. */
  const CLOCK_MS = 10_000;

  const slotId = $derived(
    workspace.slots.find((slot) => slot.character?.id === character.id)?.id,
  );
  const expeditions = $derived(slotId ? characterSheets.get(slotId)?.expeditions : null);
  let now = $state(Date.now());

  onMount(() => {
    const clock = setInterval(() => (now = Date.now()), CLOCK_MS);

    return () => clearInterval(clock);
  });
</script>

{#if expeditions && expeditions.assignments.length > 0}
  <p class="text-xs text-ink-muted">Refreshes in {formatFreeIn(expeditions.endsAt - now)}</p>
  <ul class="flex flex-col gap-3">
    {#each expeditions.assignments as expedition (expedition.familyId)}
      <ExpeditionCard {expedition} />
    {/each}
  </ul>
{:else}
  <p class="text-xs text-ink-muted">The guild has no assignments right now.</p>
{/if}
