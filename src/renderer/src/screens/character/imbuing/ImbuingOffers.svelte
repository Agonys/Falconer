<script lang="ts">
  import Gem from '@lucide/svelte/icons/gem';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { imbuementIconUrl } from '@renderer/library/iconUrls';
  import type { ImbuementLine } from './listImbuementLines';
  import { nameTier, TIER_NAMES } from './tierNames';

  interface Props {
    lines: ImbuementLine[];
    tier: number;
    line: string | null;
    onTier: (tier: number) => void;
    onLine: (line: string) => void;
  }

  let { lines, tier, line, onTier, onLine }: Props = $props();
</script>

<fieldset class="grid grid-cols-3 gap-1" aria-label="Tier">
  {#each TIER_NAMES as name, index (name)}
    <button
      type="button"
      class={[
        'min-h-7 rounded border hover:border-focus',
        tier === index + 1 ? 'border-focus bg-surface-raised' : 'border-line-strong',
      ]}
      aria-pressed={tier === index + 1}
      onclick={() => onTier(index + 1)}
    >
      {name}
    </button>
  {/each}
</fieldset>
<ul class="flex flex-col gap-0.5">
  {#each lines as { id, name, tiers } (id)}
    {@const offer = tiers.find((each) => each.tier === tier)}
    <li>
      <button
        type="button"
        class={[
          'flex w-full items-center gap-2 rounded border p-1 text-left disabled:text-ink-muted',
          offer && line === id
            ? 'border-focus bg-surface-raised'
            : 'border-transparent enabled:hover:border-focus',
        ]}
        aria-pressed={offer !== undefined && line === id}
        disabled={!offer}
        onclick={() => onLine(id)}
      >
        <GameIcon src={imbuementIconUrl((offer ?? tiers[0]).id)} fallback={Gem} size={32} />
        <span class="min-w-0 flex-1">
          <span class="block font-semibold">{name}</span>
          <span class="block text-[11px] leading-4 text-ink-muted">
            {offer?.description ??
              `This item takes it only up to ${nameTier(tiers[tiers.length - 1].tier)}.`}
          </span>
        </span>
      </button>
    </li>
  {:else}
    <li class="text-ink-muted">This item cannot take any further imbuement.</li>
  {/each}
</ul>
