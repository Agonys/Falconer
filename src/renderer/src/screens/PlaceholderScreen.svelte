<script lang="ts">
  import type { ViewDefinition } from '@renderer/types/view';

  interface Props {
    view: ViewDefinition;
    note: string;
  }

  let { view, note }: Props = $props();
</script>

<div
  class="grid flex-1 place-items-center rounded-md border border-dashed border-line-strong p-4 text-center text-ink-muted"
>
  Our {view.label} screen goes here. {note}
</div>
