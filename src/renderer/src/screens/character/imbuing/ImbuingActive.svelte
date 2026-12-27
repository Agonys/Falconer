<script lang="ts">
  import { describeImbuement } from '@renderer/screens/character/describeImbuement';
  import type { SheetImbuement } from '@shared/views/CharacterSheet';

  interface Props {
    imbuement: SheetImbuement;
  }

  let { imbuement }: Props = $props();

  const description = $derived(describeImbuement(imbuement));
  const share = $derived(
    imbuement.totalMs > 0 ? Math.min(1, imbuement.remainingMs / imbuement.totalMs) : 0,
  );
</script>

<p class="text-ink-muted">{imbuement.description}</p>
<p class="flex justify-between gap-2">
  Hunt time left
  <span class={['font-mono', description.isLow && 'text-loss']}>{description.timeLeft}</span>
</p>
<span class="block h-1 flex-none bg-line" aria-hidden="true">
  <span
    class={['block h-full', description.isLow ? 'bg-loss' : 'bg-gain']}
    style:width="{share * 100}%"
  ></span>
</span>
