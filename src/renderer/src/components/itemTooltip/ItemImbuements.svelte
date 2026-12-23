<script lang="ts">
  import type { ImbuementRow } from './describeImbuements';

  let { rows }: { rows: ImbuementRow[] } = $props();
</script>

<ul class="border-t border-line px-3 py-2" aria-label="Imbuements">
  {#each rows as { name, timeLeft, dotClass }, index (index)}
    <li class="flex items-center gap-2">
      <span class={['size-2 flex-none rounded-full', dotClass]} aria-hidden="true"></span>
      <span class={['min-w-0 flex-1', !name && 'text-ink-muted']}>{name ?? 'Empty slot'}</span>
      <span class="whitespace-nowrap text-ink-muted">{timeLeft}</span>
    </li>
  {/each}
</ul>
