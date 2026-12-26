<script lang="ts">
  import Star from '@lucide/svelte/icons/star';
  import X from '@lucide/svelte/icons/x';
  import { monsterEntryOpener } from '@renderer/screens/bestiary/monsterEntryOpener';
  import { formatFreeIn } from '@renderer/screens/prey/formatPreyTime';
  import { characterWindows } from '@renderer/stores/characterWindows.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { MAX_TRACKED_MONSTERS } from '@shared/workspace/TrackedMonsters';
  import { onMount } from 'svelte';
  import BestiaryPicker from './BestiaryPicker.svelte';
  import BestiaryRow from './BestiaryRow.svelte';
  import { type BestiaryStage, bestiaryStage } from './bestiaryStage';
  import { estimateFillMs } from './estimateFillMs';
  import RouteBestiary from './RouteBestiary.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  /** The estimates show whole minutes. */
  const CLOCK_MS = 10_000;

  let isAdding = $state(false);
  let now = $state(Date.now());

  const slotId = $derived(
    workspace.slots.find((slot) => slot.character?.id === character.id)?.id ?? null,
  );
  const sheet = $derived(slotId ? ownViews.get(slotId, 'sheet') : null);
  const hunt = $derived(sheet?.hunt ?? null);
  const isStatic = $derived(workspace.staticLayoutCharacterIds.includes(character.id));
  const tracked = $derived(workspace.trackedMonsters[character.name] ?? []);
  // Favourites first; each group as added.
  const sortedTracked = $derived(
    [...tracked].sort((first, second) => Number(second.isFavourite) - Number(first.isFavourite)),
  );
  const trackedIds = $derived(new Set(tracked.map(({ id }) => id)));
  const isFull = $derived(tracked.length >= MAX_TRACKED_MONSTERS);

  onMount(() => {
    const clock = setInterval(() => (now = Date.now()), CLOCK_MS);

    return () => clearInterval(clock);
  });

  /** `2h 15m`; null without a kill rate. */
  function fillsInOf(monsterId: string): string | null {
    const stage = stageOf(monsterId);
    const tally = hunt?.tally;
    if (!stage || !tally) return null;

    const kills = tally.kills[monsterId] ?? 0;
    const fillMs = estimateFillMs(stage, kills, now - tally.countingSince);

    return fillMs === null ? null : formatFreeIn(fillMs);
  }

  function stageOf(monsterId: string): BestiaryStage | null {
    const bestiary = sheet?.bestiary;
    if (!bestiary) return null;

    const killsRequired =
      cyclopedia.all?.monsters[monsterId]?.killsRequired ?? bestiary.killsRequired;
    if (killsRequired === null) return null;

    const kills = bestiary.kills[monsterId] ?? 0;

    return bestiaryStage(kills, killsRequired, bestiary.stages[monsterId] ?? 0);
  }

  function bestiaryOpener(monsterId: string): (() => void) | null {
    return slotId ? monsterEntryOpener(character.id, slotId, monsterId) : null;
  }

  // The click may send the game its one `cyclopedia-request`, only while the app has no list.
  function toggleAdding(): void {
    isAdding = !isAdding;
    if (isAdding && !cyclopedia.all && slotId) cyclopedia.request(slotId);
  }
</script>

{#if hunt || isStatic}
  <!-- Static: of one height, so the tracked list below stays where it is. -->
  <section
    class={['flex flex-col gap-2', isStatic && 'h-48 flex-none overflow-y-auto']}
    aria-label="This hunt"
  >
    <h5 class="text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
      {hunt?.name ?? 'Not hunting'}
    </h5>
    <ul class="flex flex-col gap-2">
      {#each hunt?.monsters ?? [] as monster (monster.id)}
        <BestiaryRow
          {monster}
          stage={stageOf(monster.id)}
          fillsIn={fillsInOf(monster.id)}
          onOpenBestiary={bestiaryOpener(monster.id)}
        />
      {/each}
    </ul>
  </section>
{/if}

{#if sheet?.routeMonsters.length}
  <RouteBestiary
    monsters={sheet.routeMonsters}
    isOpen={characterWindows.isOpen(character.id, 'routeBestiary')}
    onToggle={() => characterWindows.toggle(character.id, 'routeBestiary')}
    isHeightCapped={isStatic}
    {stageOf}
    openerOf={bestiaryOpener}
  />
{/if}

<section class="flex flex-col gap-2" aria-label="Tracked monsters">
  <h5 class="text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
    Tracked ({tracked.length} / {MAX_TRACKED_MONSTERS})
  </h5>
  <ul class="flex flex-col gap-2">
    {#each sortedTracked as monster (monster.id)}
      <BestiaryRow
        {monster}
        stage={stageOf(monster.id)}
        fillsIn={fillsInOf(monster.id)}
        onOpenBestiary={bestiaryOpener(monster.id)}
      >
        {#snippet actions()}
          <div class="flex flex-none flex-col">
            <button
              type="button"
              class="flex size-6 items-center justify-center rounded text-ink-muted hover:text-ink"
              aria-label="Favourite {monster.name}"
              aria-pressed={monster.isFavourite}
              title={monster.isFavourite ? 'Remove from favourites' : 'Mark as favourite'}
              onclick={() => workspace.toggleFavouriteMonster(character.name, monster.id)}
            >
              <Star
                size={13}
                class={monster.isFavourite ? 'fill-current text-focus' : ''}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              class="flex size-6 items-center justify-center rounded text-ink-muted hover:text-ink"
              aria-label="Stop tracking {monster.name}"
              title="Stop tracking"
              onclick={() => workspace.untrackMonster(character.name, monster.id)}
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
        {/snippet}
      </BestiaryRow>
    {:else}
      <li class="text-xs text-ink-muted">No monsters tracked.</li>
    {/each}
  </ul>
  <button
    type="button"
    class="min-h-8 rounded-md border border-line-strong px-2.5 text-xs hover:border-focus disabled:opacity-50"
    disabled={isFull && !isAdding}
    title={isFull ? 'The list is full: remove a monster first' : undefined}
    onclick={toggleAdding}
  >
    {isAdding ? 'Done' : 'Add monster'}
  </button>
  {#if isAdding && !isFull}
    <BestiaryPicker
      {slotId}
      {trackedIds}
      onPick={(monster) => workspace.trackMonster(character.name, monster)}
    />
  {/if}
</section>
