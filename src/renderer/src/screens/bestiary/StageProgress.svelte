<script lang="ts">
  import type { BestiaryEntry } from './bestiaryEntry';

  interface Props {
    entry: BestiaryEntry;
  }

  let { entry }: Props = $props();
</script>

<!-- Kills towards the next stage, green once it only waits to be unlocked. -->
<p class={['text-xs tabular-nums', entry.isReady ? 'text-gain' : 'text-ink-muted']}>
  {entry.isReady ? '✓ ' : ''}{entry.progress.toLocaleString('en-US')} / {entry.size.toLocaleString(
    'en-US',
  )}
</p>
<div class="h-1.5 w-full overflow-hidden rounded-full bg-line-strong">
  <div
    class={['h-full', entry.isReady ? 'bg-gain' : 'bg-focus']}
    style:width="{entry.percent}%"
  ></div>
</div>
