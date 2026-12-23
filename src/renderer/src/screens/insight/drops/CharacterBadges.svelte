<script lang="ts">
  import { badgeOf } from './characterBadges';
  import type { DropOwner } from './dropModel';

  interface Props {
    owners: DropOwner[];
    /** Every character the page knows, for their colours. */
    names: readonly string[];
  }

  let { owners, names }: Props = $props();
</script>

<span class="flex flex-wrap gap-0.5">
  {#each owners as { character, count } (character)}
    {@const { initial, classes } = badgeOf(character, names)}
    <span
      class={['grid size-4.5 place-items-center rounded text-[10px] font-bold', classes]}
      role="img"
      aria-label="{character} {count}"
      title="{character} ×{count.toLocaleString('en-US')}"
    >
      {initial}
    </span>
  {/each}
</span>
