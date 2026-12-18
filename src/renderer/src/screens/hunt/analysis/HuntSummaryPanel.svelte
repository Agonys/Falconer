<script lang="ts">
  import LootBands from '@renderer/screens/hunt/loot/LootBands.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import type { HuntMode } from '@renderer/stores/huntAnalyses.svelte';
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import HuntFace from './HuntFace.svelte';

  interface Props {
    hunt: HuntSummary;
    mode: HuntMode;
    onOpen: () => void;
  }

  let { hunt, mode, onOpen }: Props = $props();

  const record = $derived(hunt.bests[mode]);
  const monsters = $derived(
    hunt.monsters.map((monster) => ({
      monster,
      experience: cyclopedia.all?.monsters[monster.bestiaryId ?? '']?.experience,
    })),
  );
</script>

<!-- The selected hunt in short: the full details are a click away. -->
<article class="flex flex-col gap-3" aria-label="Selected hunt">
  <header class="flex items-center gap-3">
    <span class="flex rounded-lg border border-line-strong bg-surface-sunken p-1">
      <HuntFace monster={hunt.monsters[hunt.portraitIndex] ?? null} size={64} />
    </span>
    <div class="flex min-w-0 flex-col items-start gap-1">
      <h4 class="text-lg font-bold wrap-break-word">{hunt.name}</h4>
      <button
        type="button"
        class="rounded-md border border-line-strong px-2.5 py-0.5 text-xs hover:border-focus"
        onclick={onOpen}
      >
        Open details
      </button>
    </div>
  </header>

  {#if record}
    <dl class="grid grid-cols-2 gap-2">
      <div>
        <dt class="text-[11px] text-ink-muted uppercase">{mode} XP record</dt>
        <dd class="text-2xl font-bold">
          {formatCompactNumber(record.experiencePerHour)}<span class="text-xs">/h</span>
        </dd>
      </div>
      <div>
        <dt class="text-[11px] text-ink-muted uppercase">{mode} profit record</dt>
        <dd class={['text-2xl font-bold', record.balancePerHour < 0 ? 'text-loss' : 'text-gold']}>
          {formatCompactNumber(record.balancePerHour)}<span class="text-xs">/h</span>
        </dd>
      </div>
    </dl>
  {:else}
    <p class="text-xs text-ink-muted">No {mode} record</p>
  {/if}

  <section class="flex flex-col gap-1" aria-label="Monsters">
    <h5 class="text-xs font-bold text-ink-muted uppercase">Monsters</h5>
    <ul class="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-1">
      {#each monsters as { monster, experience }, index (index)}
        <li class="flex items-center gap-2 rounded-md bg-surface-raised p-1">
          <HuntFace {monster} />
          <div class="min-w-0 text-xs">
            <p class="truncate" title={monster.name}>{monster.name}</p>
            <p class="text-experience">{experience?.toLocaleString('en-US') ?? '—'} XP</p>
          </div>
        </li>
      {/each}
    </ul>
    {#if !cyclopedia.all}
      <p class="text-[11px] text-ink-muted">Click a hunt to read its monsters’ XP from the game.</p>
    {/if}
  </section>

  <section class="flex flex-col gap-1" aria-label="Possible loot">
    <h5 class="text-xs font-bold text-ink-muted uppercase">Possible loot</h5>
    <LootBands loot={hunt.loot} />
  </section>
</article>
