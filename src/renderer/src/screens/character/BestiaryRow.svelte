<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import Star from '@lucide/svelte/icons/star';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import type { SheetMonster } from '@shared/views/CharacterSheet';
  import type { Snippet } from 'svelte';
  import type { BestiaryStage } from './bestiaryStage';

  interface Props {
    monster: SheetMonster;
    /** null: the game hasn't told the kill counts. */
    stage: BestiaryStage | null;
    /** How long until the stage is filled at the current hunt's rate; null: no rate. */
    fillsIn: string | null;
    /** null: no bestiary entry, the picture and name are not buttons. */
    onOpenBestiary: (() => void) | null;
    /** Buttons at the right end. */
    actions?: Snippet;
  }

  let { monster, stage, fillsIn, onOpenBestiary, actions }: Props = $props();

  const bestiaryTitle = $derived(`Open ${monster.name} in the Bestiary`);

  const percent = $derived(
    stage && stage.size > 0 ? Math.min(100, (stage.progress / stage.size) * 100) : 0,
  );
</script>

<li class="flex items-center gap-2">
  {#snippet picture()}
    <GameIcon
      src={outfitIconUrl(monster.outfitId, monster.outfitColors ?? undefined)}
      fallback={Skull}
      size={48}
    />
  {/snippet}
  {#if onOpenBestiary}
    <button
      type="button"
      class="flex-none cursor-pointer rounded-md hover:bg-line"
      aria-label={bestiaryTitle}
      title={bestiaryTitle}
      onclick={onOpenBestiary}
    >
      {@render picture()}
    </button>
  {:else}
    {@render picture()}
  {/if}
  <div class="flex min-w-0 flex-1 flex-col gap-0.5">
    <div class="flex items-baseline justify-between gap-2 text-xs">
      {#if onOpenBestiary}
        <button
          type="button"
          class="cursor-pointer truncate font-bold hover:text-focus hover:underline"
          title={bestiaryTitle}
          onclick={onOpenBestiary}
        >
          {monster.name}
        </button>
      {:else}
        <span class="truncate font-bold" title={monster.name}>{monster.name}</span>
      {/if}
      <span
        class={['flex flex-none items-center gap-0.5', stage?.tier ? 'text-focus' : 'text-ink-muted']}
        title={stage ? `Tier ${stage.tier}` : undefined}
      >
        {#if stage}
          <Star size={12} class={stage.tier ? 'fill-current' : ''} aria-label="Tier" />
          {stage.tier}
        {:else}
          —
        {/if}
      </span>
    </div>
    <div class="h-1.5 overflow-hidden rounded-full bg-line-strong">
      <div class="h-full bg-focus" style:width="{percent}%"></div>
    </div>
    <p class="flex justify-between gap-2 text-[11px] text-ink-muted">
      <span>
        {stage
          ? `${stage.progress.toLocaleString('en-US')} / ${stage.size.toLocaleString('en-US')}`
          : 'Kills not known yet'}
      </span>
      {#if fillsIn}
        <span title="At this hunt's kill rate">~{fillsIn} left</span>
      {/if}
    </p>
  </div>
  {@render actions?.()}
</li>
