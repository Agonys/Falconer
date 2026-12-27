<script lang="ts">
  import Gem from '@lucide/svelte/icons/gem';
  import Plus from '@lucide/svelte/icons/plus';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { imbuementIconUrl } from '@renderer/library/iconUrls';
  import { describeImbuement } from '@renderer/screens/character/describeImbuement';
  import type { SheetImbuement } from '@shared/views/CharacterSheet';

  interface Props {
    imbuement: SheetImbuement | null;
    onPick: () => void;
  }

  let { imbuement, onPick }: Props = $props();

  const description = $derived(imbuement && describeImbuement(imbuement));
  const label = $derived(
    imbuement && description ? `${imbuement.name}, ${description.timeLeft} left` : 'Empty slot',
  );
</script>

<button
  type="button"
  class={[
    'grid size-9 flex-none place-items-center rounded-sm border bg-surface-sunken hover:border-focus',
    imbuement ? 'border-line' : 'border-dashed border-line-strong text-ink-muted',
  ]}
  title={label}
  aria-label={label}
  onclick={onPick}
>
  {#if imbuement}
    <GameIcon src={imbuementIconUrl(imbuement.id)} fallback={Gem} size={32} />
  {:else}
    <Plus size={14} aria-hidden="true" />
  {/if}
</button>
