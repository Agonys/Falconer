<script lang="ts">
  import { countPreyTimeLeft } from '@renderer/screens/prey/countPreyTimeLeft';
  import { describePreyBonus } from '@renderer/screens/prey/describePreyBonus';
  import { formatPreyTime } from '@renderer/screens/prey/formatPreyTime';
  import PreyMonsterPicture from '@renderer/screens/prey/PreyMonsterPicture.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const TICK_MS = 1000;
  /** The static layout holds this many places, whatever is unlocked. */
  const STATIC_SLOT_COUNT = 3;

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const prey = $derived(slotId ? (ownViews.get(slotId, 'prey')?.prey ?? null) : null);
  const unlockedSlots = $derived(
    (prey?.slots ?? []).flatMap((slot, index) =>
      slot.state === 'locked'
        ? []
        : [{ slot, index, monster: slot.state === 'active' ? slot.monster : null }],
    ),
  );

  const isStatic = $derived(workspace.staticLayoutCharacterIds.includes(character.id));
  const emptyPlaceCount = $derived(
    isStatic ? Math.max(0, STATIC_SLOT_COUNT - (prey ? unlockedSlots.length : 1)) : 0,
  );
  const emptyPlaces = $derived([...Array(emptyPlaceCount).keys()]);
  let now = $state(Date.now());

  $effect(() => {
    if (slotId && !ownViews.get(slotId, 'prey')) ownViews.load(slotId, 'prey');
  });

  $effect(() => {
    const timer = setInterval(() => (now = Date.now()), TICK_MS);

    return () => clearInterval(timer);
  });

  function openPreyScreen(): void {
    workspace.openView(character.id, 'prey');
  }
</script>

{#snippet preyButton(label: string, look: string)}
  <button
    type="button"
    class="rounded-md border p-2 text-xs text-ink-muted hover:border-focus {look}"
    title="Open the Prey screen"
    onclick={openPreyScreen}
  >
    {label}
  </button>
{/snippet}

{#if !prey}
  {@render preyButton('Waiting for the prey slots…', isStatic ? 'min-h-14 border-line text-left' : 'border-line text-left')}
{:else}
  {#each unlockedSlots as { slot, index, monster } (index)}
    {#if !monster}
      {@render preyButton(
        'No active prey. Click here to select.',
        'flex min-h-14 items-center justify-center border-dashed border-line-strong',
      )}
    {:else}
      {@const boost = slot.bonus ? describePreyBonus(slot.bonus, monster.name) : null}
      {@const leftMs = countPreyTimeLeft(prey, slot, now)}
      {@const stars = slot.bonus ? `${slot.bonus.stars} of 10 stars` : null}
      <button
        type="button"
        class="flex min-h-14 flex-none items-center gap-2 rounded-md border border-line p-1.5 text-left text-xs hover:border-focus"
        title={[boost?.description || 'Open the Prey screen', stars].filter(Boolean).join(' · ')}
        onclick={openPreyScreen}
      >
        <span class="flex-none rounded-sm border border-line bg-surface-sunken p-0.5">
          <PreyMonsterPicture {monster} size={32} />
        </span>
        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
          <span class="flex items-baseline justify-between gap-2">
            <strong class="truncate">{monster.name}</strong>
            <span
              class="flex-none tabular-nums text-ink-muted"
              title={prey.countingSince === null ? 'Prey time only runs on a hunt' : 'Time left'}
            >
              {formatPreyTime(leftMs)}
            </span>
          </span>
          {#if boost}
            <span class="truncate">{boost.label} <strong>{boost.value}</strong></span>
          {/if}
          <span class="h-1 overflow-hidden rounded-full bg-line-strong" aria-hidden="true">
            <span
              class="block h-full bg-focus"
              style:width="{slot.totalMs > 0 ? Math.min(100, (leftMs / slot.totalMs) * 100) : 0}%"
            ></span>
          </span>
        </span>
      </button>
    {/if}
  {/each}
{/if}

<!-- Locked, or not said yet: their room is kept. -->
{#each emptyPlaces as place (place)}
  <p
    class="flex h-14 flex-none items-center justify-center rounded-md border border-line text-xs
      text-ink-muted"
  >
    —
  </p>
{/each}
