<script lang="ts">
  import type { CharacterBar } from './buildCharacterBars';

  interface Props {
    name: string;
    bars: CharacterBar[];
  }

  let { name, bars }: Props = $props();
</script>

<!-- One line above each bar, never two; experience has its amounts on a line under its bar. -->
<fieldset class="flex min-w-0 flex-col gap-2" aria-label="{name}'s stats">
  {#each bars as bar (bar.color)}
    <div class="flex flex-col gap-0.5">
      <div class="flex items-baseline justify-between gap-2 text-xs whitespace-nowrap">
        <span class="min-w-0 truncate font-semibold" title={bar.label}>
          {bar.label}
          {#if bar.hasTwitchBonus}· <span class="text-twitch">Twitch ×1.5</span>{/if}
        </span>
        <span class={['font-mono', bar.isLow ? 'text-loss' : 'text-ink-muted']}>
          {bar.parts?.percent ?? bar.value}
        </span>
      </div>
      <!-- The numbers say the same. -->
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
      {#if bar.parts}
        <p class="truncate text-right font-mono text-xs text-ink-muted">{bar.parts.amounts}</p>
      {/if}
    </div>
  {/each}
</fieldset>
