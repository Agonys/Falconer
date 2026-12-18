<script lang="ts">
  import type { HuntTier } from '@shared/views/HuntSummary';

  interface Props {
    tiers: HuntTier[];
    chosenIndex: number;
    onChoose: (index: number) => void;
  }

  let { tiers, chosenIndex, onChoose }: Props = $props();
</script>

<fieldset
  class="flex flex-wrap gap-1 self-start rounded-lg border border-line bg-surface-raised p-1"
  aria-label="Difficulty"
>
  {#each tiers as { name, monsterCount }, index (index)}
    <button
      type="button"
      class={[
        'rounded-md px-3 py-1 text-sm',
        index === chosenIndex ? 'bg-line text-ink' : 'text-ink-muted hover:text-ink',
      ]}
      aria-pressed={index === chosenIndex}
      title="{monsterCount} monsters"
      onclick={() => onChoose(index)}
    >
      {name} <span class="ml-1 text-ink-muted">{monsterCount}</span>
    </button>
  {/each}
</fieldset>
