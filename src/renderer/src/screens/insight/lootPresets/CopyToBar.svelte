<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import { dispatchLoot } from '@renderer/stores/dispatchLoot.svelte';
  import { lootSetups } from '@renderer/stores/lootSetups.svelte';
  import { type LootCopyPlan, planLootCopy } from '@shared/dispatchLoot/planLootCopy';
  import type { HuntLoot } from '@shared/views/HuntSummary';

  interface Props {
    sourceSlotId: string;
    /** The other open characters. */
    targets: Array<{ slotId: string; name: string }>;
    /** The chosen hunt's items. */
    loot: HuntLoot[];
  }

  let { sourceSlotId, targets, loot }: Props = $props();

  let notSentSlotId = $state<string | null>(null);
  const source = $derived(lootSetups.get(sourceSlotId));

  function planFor(slotId: string): LootCopyPlan | null {
    const target = lootSetups.get(slotId);
    if (!source || !target) return null;

    return planLootCopy(loot, source.preset, target.preset, cyclopedia.values.npc);
  }

  /** One click, one `import-loot-config`. */
  async function copy(slotId: string, plan: LootCopyPlan): Promise<void> {
    notSentSlotId = null;
    const isSent = await dispatchLoot.importCode(slotId, plan.entries, plan.listedCount);
    if (!isSent) notSentSlotId = slotId;
  }
</script>

<section class="flex flex-wrap items-center gap-2" aria-label="Copy to">
  <h3 class="text-xs font-bold text-ink-muted uppercase">Copy to</h3>
  {#each targets as { slotId, name } (slotId)}
    {@const plan = planFor(slotId)}
    {@const isDone = plan !== null && plan.entries.length === 0}
    <button
      type="button"
      class="flex min-h-7 items-center gap-1.5 rounded border border-line-strong px-2 text-xs enabled:hover:border-focus disabled:opacity-60"
      disabled={!plan || isDone}
      title="Sets this hunt's Take, Sell, Depot and Guild on {name} as here"
      onclick={() => plan && copy(slotId, plan)}
    >
      <span class="font-semibold">{name}</span>
      {#if !plan}
        <span class="text-ink-muted">not ready</span>
      {:else if isDone}
        <Check class="text-profit" size={13} aria-hidden="true" />
        <span class="text-ink-muted">same</span>
      {:else}
        <span class="text-gold">{plan.entries.length} differ</span>
      {/if}
      {#if plan && plan.skippedCount > 0}
        <span
          class="text-ink-muted"
          title="The shop doesn't buy them, or this character's guild bank doesn't take them: where they go stays as it is"
        >
          · {plan.skippedCount} can't be set
        </span>
      {/if}
    </button>
    {#if notSentSlotId === slotId}
      <span class="text-xs text-loss" role="alert">Not sent: {name} isn't ready in the game.</span>
    {/if}
  {:else}
    <span class="text-xs text-ink-muted">No other character is open.</span>
  {/each}
</section>
