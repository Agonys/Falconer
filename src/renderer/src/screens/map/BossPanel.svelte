<script lang="ts">
  import { formatCountdown } from '@renderer/screens/character/formatCountdown';
  import { workspace } from '@renderer/stores/workspace.svelte';

  interface Props {
    slotId: string;
  }

  let { slotId }: Props = $props();

  const CLOCK_MS = 1000;

  // Only while the boss is fought: not before the fight, nor once the boss is defeated.
  const boss = $derived(workspace.inGame[slotId]?.boss ?? null);
  const healthPercent = $derived(boss && !boss.isDefeated ? boss.healthPercent : null);

  let now = $state(Date.now());
  $effect(() => {
    if (boss?.endsAt == null) return;

    now = Date.now();
    const timer = setInterval(() => (now = Date.now()), CLOCK_MS);

    return () => clearInterval(timer);
  });
  const timeLeft = $derived(formatCountdown(boss?.endsAt ?? null, now));
</script>

<!-- The game's boss bar, floating over the top of the map; the map under it can still be dragged. -->
{#if boss && healthPercent !== null}
  <div
    class="pointer-events-none absolute top-2.5 left-1/2 z-10 flex w-[min(28rem,calc(100%-1.25rem))] -translate-x-1/2 flex-col gap-1.5 rounded border border-line-strong bg-surface-raised px-3 py-2"
  >
    <div class="flex items-baseline gap-2 text-sm">
      <span class="truncate font-bold">{boss.name}</span>
      <span class="ml-auto font-mono text-ink-muted">{timeLeft}</span>
    </div>
    <div
      class="h-2.5 overflow-hidden rounded-sm border border-line bg-surface-sunken"
      role="progressbar"
      aria-label="{boss.name}'s health"
      aria-valuenow={healthPercent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div class="h-full bg-loss" style:width="{healthPercent}%"></div>
    </div>
  </div>
{/if}
