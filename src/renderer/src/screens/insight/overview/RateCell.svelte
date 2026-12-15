<script lang="ts">
  /** Gain: green above 0. Loss: red above 0. Signed: green above 0, red below. */
  type Tone = 'neutral' | 'gain' | 'loss' | 'signed';

  interface Props {
    label: string;
    /** Per hour; null until a minute was counted. */
    perHour: number | null;
    /** Since we began counting; null when unknown. */
    total: number | null;
    tone?: Tone;
    /** Where it comes from. */
    title?: string;
  }

  let { label, perHour, total, tone = 'neutral', title }: Props = $props();

  const UNKNOWN = '—';
  const UNITS = [
    { size: 1e9, suffix: 'B' },
    { size: 1e6, suffix: 'M' },
    { size: 1e3, suffix: 'K' },
  ];

  /** Three digits at most (`205K`, `1.23M`, `48`): four columns share a card. */
  function short(value: number): string {
    const unit = UNITS.find(({ size }) => value >= size * 0.9995);
    if (!unit) return String(value);

    const scaled = value / unit.size;
    const decimals = scaled >= 99.95 ? 0 : scaled >= 9.995 ? 1 : 2;
    return `${Number(scaled.toFixed(decimals))}${unit.suffix}`;
  }

  function colorOf(value: number | null): string | null {
    if (value === null || value === 0 || tone === 'neutral') return null;
    if (tone === 'gain') return value > 0 ? 'text-gain' : null;
    if (tone === 'loss') return value > 0 ? 'text-loss' : null;

    return value > 0 ? 'text-gain' : 'text-loss';
  }

  function show(value: number | null): string {
    if (value === null) return UNKNOWN;

    const rounded = Math.round(value);
    const sign = tone === 'signed' && rounded > 0 ? '+' : rounded < 0 ? '−' : '';
    return `${sign}${short(Math.abs(rounded))}`;
  }
</script>

<div class="flex min-w-0 flex-col border-l border-line px-2.5 first:border-l-0 first:pl-0" {title}>
  <span class="truncate text-[11px] text-ink-muted">{label}</span>
  <span class={['truncate font-mono text-sm', colorOf(perHour)]}>
    {show(perHour)}{#if perHour !== null}<span class="ml-0.5 text-[10px] text-ink-muted">/h</span>{/if}
  </span>
  <span
    class={[
      'mt-1 truncate border-t border-line pt-1 font-mono text-xs',
      colorOf(total) ?? 'text-ink-muted',
    ]}
  >
    {show(total)}
  </span>
</div>
