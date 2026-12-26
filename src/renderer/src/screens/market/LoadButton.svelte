<script lang="ts">
  interface Props {
    text: string;
    onClick: () => void;
  }

  let { text, onClick }: Props = $props();
</script>

<!-- A screen that appeared by itself asked nothing: this is the click that asks. -->
<button
  type="button"
  class="m-auto rounded-md border border-line-strong px-3 py-1 text-xs hover:border-focus"
  onclick={onClick}
>
  {text}
</button>
