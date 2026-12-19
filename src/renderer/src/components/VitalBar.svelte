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
    /** The 12px bar of Insight's cards. */
    thick?: boolean;
    /** A magic shield over the bar, in percents of the whole bar, as the game draws it. */
    shieldPercent?: number | null;
    /** The Twitch viewer bonus: violet stripes across the whole bar. */
    isTwitchBoosted?: boolean;
  }

  let {
    percent,
    color,
    label,
    fromRight = false,
    thin = false,
    thick = false,
    shieldPercent = null,
    isTwitchBoosted = false,
  }: Props = $props();
</script>

<!-- The track is lighter than the rail, so the bar's end shows even when it's nearly empty. -->
<div
  class={[
    'relative overflow-hidden rounded-[3px] bg-line-strong',
    thin ? 'h-[5px]' : thick ? 'h-3' : 'h-[7px]',
  ]}
  title={shieldPercent === null ? `${label} ${percent}%` : `${label} ${percent}%, magic shield ${shieldPercent}%`}
>
  <div class={['h-full', fromRight && 'ml-auto']} style:width="{percent}%" style:background={color}></div>
  {#if shieldPercent !== null}
    <!-- The game's colours, without its moving threads. -->
    <div
      class={['absolute inset-y-0', fromRight ? 'right-0' : 'left-0']}
      style:width="{shieldPercent}%"
      style:background="repeating-linear-gradient(135deg, #7ff0ff 0 3px, rgb(8 30 48 / 72%) 3px 6px)"
    ></div>
  {/if}
  {#if isTwitchBoosted}
    <div class="absolute inset-0 bg-stripes-twitch"></div>
  {/if}
</div>
