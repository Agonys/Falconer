<script lang="ts">
  import Star from '@lucide/svelte/icons/star';

  interface Props {
    tier: number;
  }

  let { tier }: Props = $props();
</script>

<span
  class={[
    'flex flex-none items-center gap-0.5 text-xs font-bold',
    tier > 0 ? 'text-gold' : 'text-ink-muted',
  ]}
  title="Tier {tier}"
>
  <Star size={12} class={tier > 0 ? 'fill-current' : ''} aria-label="Tier" />{tier}
</span>
