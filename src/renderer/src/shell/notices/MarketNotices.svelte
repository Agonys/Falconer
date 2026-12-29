<script lang="ts">
  import { marketNotices } from '@renderer/stores/marketNotices.svelte';
  import NoticeCard from './NoticeCard.svelte';

  interface Props {
    /** The pane's own character. */
    slotId: string;
  }

  let { slotId }: Props = $props();
</script>

<div
  class="pointer-events-none absolute top-2 left-1/2 z-30 flex w-80 max-w-[calc(100%-1rem)] -translate-x-1/2 flex-col gap-2"
  role="status"
>
  {#each marketNotices.shownIn(slotId) as notice (notice.id)}
    <NoticeCard
      title="Market"
      characterName={notice.characterName}
      raisedAt={notice.raisedAt}
      onDismiss={() => marketNotices.dismiss(notice.id)}
    >
      <p class={notice.isDone ? 'text-gain' : 'text-loss'}>{notice.message}</p>
    </NoticeCard>
  {/each}
</div>
