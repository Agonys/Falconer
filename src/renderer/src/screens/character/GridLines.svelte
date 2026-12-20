<script lang="ts">
  interface Props {
    /** The squares' side: a column's width and a row's height, what windows snap to. */
    cellPx: number;
  }

  let { cellPx }: Props = $props();

  const patternId = $props.id();
</script>

<!-- Where a held window can go, faintly, behind the windows. -->
<svg class="pointer-events-none absolute inset-0 size-full text-ink/15" aria-hidden="true">
  <pattern id={patternId} width={cellPx} height={cellPx} patternUnits="userSpaceOnUse">
    <path
      d="M 0.5 0 V {cellPx} M 0 0.5 H {cellPx}"
      fill="none"
      stroke="currentColor"
      stroke-dasharray="4 4"
    />
  </pattern>
  <rect width="100%" height="100%" fill="url(#{patternId})" />
  <!-- The pattern draws each cell's left side: the last column's right one is missing. -->
  <line x1="100%" x2="100%" y2="100%" stroke="currentColor" stroke-dasharray="4 4" />
</svg>
