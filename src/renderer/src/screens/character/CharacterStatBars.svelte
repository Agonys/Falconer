<script lang="ts">
  import type { CharacterBar } from './buildCharacterBars';

  interface Props {
    name: string;
    bars: CharacterBar[];
  }

  let { name, bars }: Props = $props();
</script>

{#if bars.length > 0}
  <fieldset class="flex min-w-0 flex-col gap-2" aria-label="{name}'s stats">
    {#each bars as bar (bar.label)}
      <div class="flex flex-col gap-0.5">
        <div class="flex items-baseline justify-between gap-2 text-xs">
          <span class="font-semibold">
            {bar.label}
            {#if bar.hasTwitchBonus}· <span class="text-twitch">Twitch ×1.5</span>{/if}
          </span>
          <span class={['font-mono', bar.isLow ? 'text-loss' : 'text-ink-muted']}>{bar.value}</span>
        </div>
        <!-- The numbers above say the same. -->
        <div class="relative h-2.5 overflow-hidden rounded-sm bg-surface-raised" aria-hidden="true">
          <div class="h-full {bar.color}" style:width="{bar.percent}%"></div>
          {#if bar.shieldPercent !== undefined}
            <div
              class="absolute inset-y-0 left-0 bg-mana-shield"
              style:width="{bar.shieldPercent}%"
              title="Magic shield {bar.shieldPercent}%"
            ></div>
          {/if}
        </div>
      </div>
    {/each}
  </fieldset>
{/if}
