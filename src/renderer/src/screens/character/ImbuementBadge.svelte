<script lang="ts">
  import Gem from '@lucide/svelte/icons/gem';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { imbuementIconUrl } from '@renderer/library/iconUrls';
  import type { SheetImbuement } from '@shared/views/CharacterSheet';
  import { describeImbuement } from './describeImbuement';

  interface Props {
    imbuement: SheetImbuement;
  }

  let { imbuement }: Props = $props();

  const description = $derived(describeImbuement(imbuement));
</script>

<!-- One imbuement in its slot's place; what it gives is said on hover. -->
<li
  class="flex h-10 min-w-0 items-center gap-1.5 rounded-sm border border-line bg-surface-sunken pr-2 pl-1"
  title={imbuement.description}
>
  <GameIcon src={imbuementIconUrl(imbuement.id)} fallback={Gem} size={32} />
  <div class="min-w-0 text-[11px] leading-4">
    <p class="truncate font-bold">{description.name}</p>
    <p class="whitespace-nowrap text-ink-muted">
      {description.power} ·
      <span class={['font-mono', description.isLow && 'text-loss']}>{description.timeLeft}</span>
    </p>
  </div>
</li>
