<script lang="ts">
  import BossPicture from '@renderer/screens/bestiary/BossPicture.svelte';
  import LootIcon from '@renderer/screens/hunt/loot/LootIcon.svelte';
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import type { DailyBoss, DailyBossEntry, DailyBossRoomListing } from '@shared/views/DailyBosses';
  import BossRequirements from './BossRequirements.svelte';
  import BossRoomList from './BossRoomList.svelte';
  import { describeBossState } from './describeBossState';
  import { describeRoomBlock } from './describeRoomBlock';
  import OpenRoomBar from './OpenRoomBar.svelte';

  interface Props {
    characterId: string;
    slotId: string;
    level: number | null;
    boss: DailyBoss;
    rooms: DailyBossRoomListing[];
    entry: DailyBossEntry;
    now: number;
  }

  let { characterId, slotId, level, boss, rooms, entry, now }: Props = $props();

  const STATE_CLASSES = { available: 'text-gain', timer: 'text-gold', locked: 'text-ink-muted' };

  const bossState = $derived(describeBossState(boss, now));
  const block = $derived(describeRoomBlock(boss, entry, now));
</script>

<button
  type="button"
  class="flex-none self-start text-xs text-ink-muted hover:text-ink"
  onclick={() => adventurePages.showBoss(characterId, null)}
>
  ‹ Back to the bosses
</button>

<header class="flex flex-none items-center gap-3 border-b border-line pb-3">
  <BossPicture {boss} size={64} />
  <div class="min-w-0 flex-1">
    <p class="text-xs font-bold tracking-wider text-ink-muted uppercase">Daily boss</p>
    <h4 class="text-lg font-bold">{boss.name}</h4>
  </div>
  <p class={['flex-none text-sm tabular-nums', STATE_CLASSES[bossState.kind]]}>{bossState.text}</p>
</header>

<div class="grid flex-none gap-x-6 gap-y-4 @min-[560px]:grid-cols-2">
  <section class="flex min-w-0 flex-col gap-2" aria-label="Before departure">
    <h4 class="font-bold">Before departure</h4>
    <BossRequirements {boss} {level} {now} />
  </section>
  <BossRoomList {slotId} bossId={boss.id} {rooms} isBlocked={block !== null} refusal={entry.refusal} />
  {#if boss.loot.length > 0}
    <section class="flex min-w-0 flex-col gap-2" aria-label="Loot">
      <h4 class="font-bold">Loot</h4>
      <ul class="flex flex-wrap gap-1">
        {#each boss.loot as item, index (index)}
          <li><LootIcon itemId={item.itemId} rarity={item.rarity} name={item.name} /></li>
        {/each}
      </ul>
    </section>
  {/if}
</div>

<OpenRoomBar {slotId} bossId={boss.id} {block} />
