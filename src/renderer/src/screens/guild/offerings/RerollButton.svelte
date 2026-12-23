<script lang="ts">
  import RefreshCw from '@lucide/svelte/icons/refresh-cw';
  import { formatCount } from '@renderer/screens/guild/formatCount';
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';

  interface Props {
    /** What is drawn anew. */
    subject: string;
    price: number;
    canReroll: boolean;
    onReroll: () => void;
  }

  let { subject, price, canReroll, onReroll }: Props = $props();

  const isFree = $derived(price <= 0);
  const label = $derived(
    `Reroll ${subject}: ${isFree ? 'free' : `${formatCount(price)} gold from the guild bank`}`,
  );
</script>

<button
  type="button"
  class="flex h-7 flex-none items-center gap-1 rounded-md border border-line-strong px-2 text-xs tabular-nums enabled:hover:border-focus disabled:opacity-45"
  disabled={!canReroll}
  title={label}
  aria-label={label}
  onclick={onReroll}
>
  <RefreshCw size={12} aria-hidden="true" />
  {isFree ? 'Free' : formatCompactNumber(price)}
</button>
