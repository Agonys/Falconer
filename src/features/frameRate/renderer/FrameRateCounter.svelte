<script lang="ts">
  import { frameRateMeter } from './FrameRateMeter.svelte';

  $effect(() => frameRateMeter.watch());
</script>

<!--
  In the bottom left corner, as in the game views: small enough for the screen's own padding, and
  clicks go through it.
-->
<div
  class="pointer-events-none absolute bottom-0 left-1 z-10 rounded-sm bg-black/60 px-1 font-mono text-[9px] leading-[10px] font-semibold text-gain tabular-nums"
>
  {frameRateMeter.framesPerSecond ?? '–'} FPS
</div>
