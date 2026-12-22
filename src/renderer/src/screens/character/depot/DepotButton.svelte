<script lang="ts">
  import { depotClicks } from './depotClicks';

  interface Props {
    slotId: string;
    isInCity: boolean;
  }

  let { slotId, isInCity }: Props = $props();
</script>

<button
  type="button"
  class="min-h-8 rounded-md border border-line-strong px-2.5 text-xs enabled:hover:border-focus disabled:opacity-40"
  disabled={!isInCity}
  title={isInCity ? undefined : 'The depot opens in the city only'}
  onclick={() => depotClicks.open(slotId)}
>
  Depot
</button>
