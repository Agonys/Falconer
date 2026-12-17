<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import type { PartyKills } from './overviewModel';

  interface Props {
    kills: PartyKills[];
  }

  let { kills }: Props = $props();
</script>

<!-- The party's kills this hunt: each species once as a row (picture, name, count), the rows filling the width and wrapping. -->
<section class="flex min-w-0 flex-col gap-1.5 @min-[560px]:items-end" aria-label="Kills this hunt">
  <h4 class="text-[11px] text-ink-muted">Kills</h4>
  {#if kills.length === 0}
    <p class="text-xs text-ink-muted">None counted yet in this hunt.</p>
  {:else}
    <ul class="flex w-full flex-wrap gap-2 @min-[560px]:justify-end">
      {#each kills as kill (kill.species)}
        <li
          class="flex min-w-40 max-w-64 flex-1 items-center gap-2 rounded-md border border-line bg-surface-raised/50 p-1.5"
          title="{kill.name}: {kill.count} killed"
        >
          <GameIcon
            src={kill.look ? outfitIconUrl(kill.look.outfitId, kill.look.outfitColors ?? undefined) : null}
            fallback={Skull}
            size={64}
          />
          <span class="flex min-w-0 flex-1 items-baseline gap-1 text-xs">
            <span class="truncate">{kill.name}</span>
            <span class="flex-none font-mono text-ink-muted">×{kill.count}</span>
          </span>
        </li>
      {/each}
    </ul>
  {/if}
</section>
