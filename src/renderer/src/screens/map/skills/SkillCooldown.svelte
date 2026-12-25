<script lang="ts">
  import type { RunningCooldown } from './findCooldown';
  import { formatCooldown } from './formatCooldown';

  interface Props {
    cooldown: RunningCooldown;
  }

  let { cooldown }: Props = $props();

  const percent = $derived((cooldown.elapsed * 100).toFixed(1));
</script>

<!-- The game's look: a dark shade that a clockwise sweep takes away, with the time left. -->
<span
  class="pointer-events-none absolute inset-0 grid place-items-center"
  style:background="conic-gradient(transparent 0% {percent}%, var(--color-cooldown) {percent}% 100%)"
>
  <span class="font-mono text-xs font-bold text-white text-shadow-cooldown">
    {formatCooldown(cooldown.remainingMs)}
  </span>
</span>
