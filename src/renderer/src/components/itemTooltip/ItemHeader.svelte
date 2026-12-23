<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import type { Verdict } from './compareWithWorn';
  import type { Badge } from './describeBadges';

  interface Props {
    itemId: number;
    name: string;
    count: number;
    tier: number | undefined;
    badges: Badge[];
    verdict: Verdict | null;
    /** The character can't wear it: the verdict is for later. */
    isUnmet: boolean;
  }

  let { itemId, name, count, tier, badges, verdict, isUnmet }: Props = $props();

  const BADGE_CLASSES: Record<Badge['kind'], string> = {
    type: 'border-line-strong bg-line text-ink-muted',
    creature: 'border-capacity/40 bg-capacity/10 text-product',
    imbuement: 'border-gain/35 bg-gain/10 text-gain',
  };
  const VERDICTS: Record<Verdict, { label: string; classes: string }> = {
    better: { label: '↑ Better', classes: 'text-gain' },
    worse: { label: '↓ Worse', classes: 'text-loss' },
  };
</script>

<header class="flex gap-2.5 p-3">
  <div class="relative flex-none self-start">
    <div class="grid size-12 place-items-center rounded-lg border border-line-strong bg-surface-sunken">
      <GameIcon src={itemIconUrl(itemId)} fallback={Package} size={40} />
    </div>
    {#if count > 1}
      <span
        class="absolute -right-1.5 -bottom-1.5 rounded-sm bg-ink px-1 text-[10px] leading-4 font-bold text-surface"
      >
        ×{count}
      </span>
    {/if}
  </div>
  <div class="min-w-0 flex-1">
    <p class="text-sm leading-tight font-bold wrap-break-word first-letter:uppercase">
      {name}
      {#if tier}<span class="text-forge-dust">T{tier}</span>{/if}
    </p>
    {#if badges.length > 0}
      <ul class="mt-1.5 flex flex-wrap gap-1">
        {#each badges as { text, kind } (text)}
          <li
            class={['rounded-sm border px-1.5 text-[10px] leading-4 font-semibold', BADGE_CLASSES[kind]]}
          >
            {text}
          </li>
        {/each}
      </ul>
    {/if}
  </div>
  {#if verdict}
    <p
      class={[
        'text-[11px] font-semibold whitespace-nowrap',
        VERDICTS[verdict].classes,
        isUnmet && 'opacity-50',
      ]}
    >
      {VERDICTS[verdict].label}
    </p>
  {/if}
</header>
