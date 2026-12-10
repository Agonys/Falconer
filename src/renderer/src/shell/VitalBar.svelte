<script lang="ts">
  interface Props {
    percent: number;
    color: string;
    label: string;
    /** Fills from the right edge, so it empties towards the right. */
    fromRight?: boolean;
  }

  let { percent, color, label, fromRight = false }: Props = $props();
</script>

<div class="track" title="{label} {percent}%">
  <div class="fill" class:from-right={fromRight} style:width="{percent}%" style:background={color}></div>
</div>

<style>
  .track {
    height: var(--vital-bar-height, 7px);
    overflow: hidden;
    border-radius: 3px;
    background: var(--surface-sunken);
  }

  .fill {
    height: 100%;
  }

  .fill.from-right {
    margin-left: auto;
  }
</style>
