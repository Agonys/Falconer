<script lang="ts">
  import { fitHuntBadges } from './fitHuntBadges';

  interface Props {
    /** The hunts' names. */
    names: string[];
  }

  let { names }: Props = $props();

  const badges = $derived(fitHuntBadges(names));
</script>

<ul class="ml-auto flex min-w-0 max-w-[35%] flex-col items-end gap-0.5" aria-label="Hunts">
  {#each badges.shown as name}
    <li
      class="max-w-full truncate rounded-full border border-line-strong px-2 text-[11px] leading-4"
      title={name}
    >
      {name}
    </li>
  {/each}
  {#if badges.hidden.length > 0}
    <li
      class="rounded-full border border-line-strong px-2 text-[11px] leading-4 text-ink-muted"
      title={badges.hidden.join('\n')}
    >
      +{badges.hidden.length}
    </li>
  {/if}
</ul>
