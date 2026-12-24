<script lang="ts">
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import type { Character } from '@renderer/types/character';
  import { onDestroy } from 'svelte';
  import BossDetail from './BossDetail.svelte';
  import BossList from './BossList.svelte';
  import BossRoomPlaceholder from './BossRoomPlaceholder.svelte';

  interface Props {
    character: Character;
    slotId: string;
  }

  let { character, slotId }: Props = $props();

  const CLOCK_MS = 1000;

  let now = $state(Date.now());
  const clock = setInterval(() => (now = Date.now()), CLOCK_MS);
  onDestroy(() => clearInterval(clock));

  const sheet = $derived(characterSheets.get(slotId));
  const daily = $derived(sheet?.dailyBosses ?? null);
  const entry = $derived(sheet?.bossEntry ?? null);
  const openBossId = $derived(adventurePages.openBoss(character.id));
  const openBoss = $derived(daily?.bosses.find(({ id }) => id === openBossId) ?? null);

  // For a window that loaded again; the game is asked only by a click.
  $effect(() => {
    if (!characterSheets.get(slotId)) characterSheets.load(slotId);
  });

  // Leaving a room, or being removed from it, comes back to its boss.
  $effect(() => {
    if (entry?.room) adventurePages.showBoss(character.id, entry.room.bossId);
  });
</script>

{#if entry?.room}
  <BossRoomPlaceholder {slotId} room={entry.room} refusal={entry.refusal} />
{:else if daily && entry && openBoss}
  <BossDetail
    characterId={character.id}
    {slotId}
    level={character.level}
    boss={openBoss}
    rooms={daily.rooms[openBoss.id] ?? []}
    {entry}
    {now}
  />
{:else}
  <BossList characterId={character.id} {slotId} {daily} {now} />
{/if}
