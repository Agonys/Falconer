<script lang="ts">
  import { dispatchLoot } from '@renderer/stores/dispatchLoot.svelte';
  import type { DispatchView } from '@shared/views/DispatchLoot';
  import { formatCountdown } from './formatCountdown';

  interface Props {
    characterId: string;
    view: DispatchView;
    class?: string;
  }

  let { characterId, view, class: className = '' }: Props = $props();

  let now = $state(Date.now());

  $effect(() => {
    const timer = setInterval(() => {
      now = Date.now();
    }, 500);

    return () => clearInterval(timer);
  });

  /** A courier's cooldown; the city's shop has none. */
  const cooldown = $derived(
    view.reach === 'hunt' ? formatCountdown(view.cooldownEndsAt, now) : null,
  );
  const preview = $derived(formatCountdown(view.preview?.endsAt ?? null, now));
  const label = $derived.by(() => {
    if (preview) return `Selling in ${preview}`;

    return cooldown ? `Dispatch loot · ready in ${cooldown}` : 'Dispatch loot';
  });
</script>

<!-- Open while cooling too: what is marked can be changed. -->
<button
  type="button"
  class="min-h-8 rounded-md border border-line-strong px-2.5 text-xs hover:border-focus {className}"
  onclick={() => dispatchLoot.open(characterId)}
>
  {label}
</button>
