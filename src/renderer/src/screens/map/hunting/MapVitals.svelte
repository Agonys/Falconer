<script lang="ts">
  import {
    buildCharacterBars,
    formatMinutes,
    STAMINA_MAX_MINUTES,
  } from '@renderer/screens/character/buildCharacterBars';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { untrack } from 'svelte';

  interface Props {
    slotId: string;
    class?: string;
  }

  let { slotId, class: className = '' }: Props = $props();

  /** For the shield's end and the free hunt time left. */
  const TICK_MS = 1000;
  let now = $state(Date.now());
  $effect(() => {
    const timer = setInterval(() => (now = Date.now()), TICK_MS);

    return () => clearInterval(timer);
  });

  $effect(() => {
    const id = slotId;
    untrack(() => ownViews.load(id, 'hunting'));
  });

  const inGame = $derived(workspace.inGame[slotId] ?? null);
  const regeneration = $derived(ownViews.get(slotId, 'hunting')?.regeneration ?? null);
  const stats = $derived(inGame?.stats ?? null);
  const bars = $derived(
    stats ? buildCharacterBars(stats, inGame?.level ?? null, inGame?.manaShield ?? null, now) : [],
  );
  const freeMinutes = $derived(
    inGame?.huntSessionEndsAt == null
      ? null
      : Math.max(0, Math.floor((inGame.huntSessionEndsAt - now) / 60_000)),
  );
  /** As the game marks it: the part of the stamina the free hunt time still covers. */
  const freePercent = $derived(
    freeMinutes === null || stats?.staminaMinutes == null
      ? null
      : (Math.min(freeMinutes, stats.staminaMinutes) / STAMINA_MAX_MINUTES) * 100,
  );

  type Bar = (typeof bars)[number];

  function isStamina(bar: Bar): boolean {
    return bar.color === 'bg-stamina';
  }

  function textOf(bar: Bar): { left: string; middle: string; right: string } {
    if (bar.parts) return { left: `Lv ${inGame?.level ?? '-'}`, middle: '', right: bar.parts.percent };
    if (isStamina(bar)) {
      return { left: '', middle: '', right: `${formatMinutes(stats?.staminaMinutes ?? 0)}h` };
    }

    const gained = bar.color === 'bg-mana' ? regeneration?.mana : regeneration?.health;

    return { left: '', middle: bar.value, right: gained ? `+${gained}` : '' };
  }

  function titleOf(bar: Bar): string {
    const shield = bar.shieldPercent === undefined ? '' : ', magic shield up';
    const free =
      isStamina(bar) && freeMinutes !== null
        ? `\nFree hunt session: ${formatMinutes(freeMinutes)} left`
        : '';

    return `${bar.label}: ${bar.value}${shield}${free}`;
  }
</script>

{#if bars.length > 0}
  <fieldset
    aria-label="Vitals"
    class="m-0 flex min-w-0 flex-col justify-center gap-1 rounded-lg border border-line bg-surface/90 p-1 select-none {className}"
  >
    {#each bars as bar (bar.color)}
      {@const text = textOf(bar)}
      <div
        class="relative h-4 overflow-hidden rounded-[3px] bg-line-strong text-[10px] text-white"
        title={titleOf(bar)}
      >
        <div class="h-full {bar.color}" style:width="{bar.percent}%"></div>
        {#if bar.shieldPercent !== undefined}
          <div class="absolute inset-y-0 left-0 bg-mana-shield" style:width="{bar.shieldPercent}%"></div>
        {/if}
        {#if isStamina(bar) && freePercent !== null}
          <div class="absolute bottom-0 left-0 h-1 bg-gold" style:width="{freePercent}%"></div>
        {/if}
        <span class="absolute inset-y-0 left-1 leading-4 text-shadow-cooldown">{text.left}</span>
        <span class="absolute inset-0 text-center leading-4 text-shadow-cooldown">{text.middle}</span>
        <span
          class={[
            'absolute inset-y-0 right-1 leading-4 text-shadow-cooldown',
            isStamina(bar) && bar.isLow && 'text-loss',
          ]}
        >
          {text.right}
        </span>
      </div>
    {/each}
  </fieldset>
{/if}
