<script lang="ts">
  interface Props {
    percent: number;
    /** Any CSS colour, e.g. `var(--color-mana)`. */
    color: string;
    label: string;
    /** Fills from the right edge, so it empties towards the right. */
    fromRight?: boolean;
    /** The 5px bar of the collapsed rail instead of 7px. */
    thin?: boolean;
  }

  let { percent, color, label, fromRight = false, thin = false }: Props = $props();
</script>

<div
  class={['overflow-hidden rounded-[3px] bg-surface-sunken', thin ? 'h-[5px]' : 'h-[7px]']}
  title="{label} {percent}%"
>
  <div class={['h-full', fromRight && 'ml-auto']} style:width="{percent}%" style:background={color}></div>
</div>
