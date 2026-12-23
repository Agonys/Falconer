<script lang="ts">
  /** sm fits a line of small text (16px), md a card (32px), lg a whole empty pane (48px). */
  const SIZES = {
    sm: 'size-4 before:border-2',
    md: 'size-8 before:border-3',
    lg: 'size-12 before:border-5',
  };

  interface Props {
    size: keyof typeof SIZES;
    /** A text colour: the ring takes it. */
    class?: string;
  }

  let { size, class: colorClass }: Props = $props();
</script>

<span
  class={[
    'relative inline-block shrink-0 rounded-full animate-loader-turn',
    'before:absolute before:inset-0 before:box-border before:rounded-full',
    'before:border-current before:animate-loader-sweep',
    SIZES[size],
    colorClass,
  ]}
  role="status"
>
  <span class="sr-only">Loading</span>
</span>
