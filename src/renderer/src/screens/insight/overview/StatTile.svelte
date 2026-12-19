<script lang="ts">
  type Tone = 'neutral' | 'gain' | 'loss';

  interface Props {
    label: string;
    value: string;
    /** Under the value: the rate, or when it began. */
    detail: string;
    tone?: Tone;
    /** Why it's blank, or where it comes from. */
    title?: string;
  }

  let { label, value, detail, tone = 'neutral', title }: Props = $props();

  const TILE_CLASSES: Record<Tone, string> = {
    neutral: 'border-line bg-surface-raised',
    gain: 'border-gain/25 bg-gain/8',
    loss: 'border-loss/25 bg-loss/8',
  };
  const TEXT_CLASSES: Record<Tone, string> = {
    neutral: 'text-ink',
    gain: 'text-gain',
    loss: 'text-loss',
  };
</script>

<div class={['flex min-w-0 flex-col gap-1 rounded-md border p-2.5', TILE_CLASSES[tone]]} {title}>
  <span class="truncate text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
    {label}
  </span>
  <span class={['truncate font-mono text-xl font-bold', TEXT_CLASSES[tone]]}>{value}</span>
  <span class="truncate font-mono text-[12px] text-ink-muted">{detail}</span>
</div>
