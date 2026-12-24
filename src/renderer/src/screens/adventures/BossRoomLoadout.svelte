<script lang="ts">
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import type { DailyBossRoomView } from '@shared/views/DailyBosses';
  import { describeStarChoice, STAR_CHOICES } from './describeStarChoice';

  interface Props {
    slotId: string;
    room: DailyBossRoomView;
  }

  let { slotId, room }: Props = $props();

  const SELECT =
    'h-8 min-w-0 rounded-md border border-line bg-surface-sunken px-2 text-xs disabled:text-ink-muted';
  const BARS = [
    { label: 'During the run', title: 'Worn when the gates close, for the march in' },
    { label: 'During the fight', title: 'Worn the moment the fight begins' },
  ];

  const you = $derived(room.members.find(({ characterId }) => characterId === room.youId));
  const unlocked = $derived(room.bosstiary?.unlocked ?? 0);
  const lit = $derived(Math.min(you?.stars ?? 0, unlocked));

  function lightStars(event: Event & { currentTarget: HTMLSelectElement }): void {
    const stars = Number(event.currentTarget.value);
    adventurePages.tellRoom(slotId, { type: 'stars', stars });
    // What is lit is what the room says next.
    event.currentTarget.value = String(lit);
  }
</script>

<!-- The bars aren't ours to change yet. -->
<div class="grid flex-none grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-2 text-xs">
  {#each BARS as bar (bar.label)}
    <label class="flex flex-col gap-1">
      {bar.label}
      <select class={SELECT} title={bar.title} disabled>
        <option>Keep my bar</option>
      </select>
    </label>
  {/each}
  <label class="flex flex-col gap-1">
    Bosstiary
    <select
      class={SELECT}
      title={room.bosstiary
        ? `Stars lit on this run: his equipment is rolled again. You have ${room.bosstiary.points} boss points.`
        : undefined}
      disabled={!room.bosstiary || room.isDeparting}
      value={String(lit)}
      onchange={lightStars}
    >
      <option value="0">None</option>
      {#each STAR_CHOICES as stars (stars)}
        <option value={String(stars)} disabled={stars > unlocked}>
          {describeStarChoice(room.bosstiary?.classification ?? 1, stars)}
          {stars > unlocked ? '(locked)' : ''}
        </option>
      {/each}
    </select>
  </label>
</div>
