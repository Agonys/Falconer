<script lang="ts">
  interface Props {
    label: string;
    value: string;
    /** Why it's blank, or where it comes from. */
    title?: string;
    isLoss?: boolean;
    isGain?: boolean;
  }

  let { label, value, title, isLoss = false, isGain = false }: Props = $props();
</script>

<div class="flex min-w-0 flex-col" {title}>
  <span class="truncate text-[11px] text-ink-muted">{label}</span>
  <span class={['truncate font-mono text-sm', isLoss && 'text-loss', isGain && 'text-gain']}>{value}</span>
</div>
