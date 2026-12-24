<script lang="ts">
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';

  interface Props {
    slotId: string;
    bossId: string;
    /** Why no room can be opened now; null: one can. */
    block: string | null;
  }

  let { slotId, bossId, block }: Props = $props();

  let isPrivate = $state(false);
</script>

<!-- Stays at the bottom of the pane, over the screen's padding; its right end is the Twitch button's. -->
<footer
  class="sticky -bottom-4 -mx-4 mt-auto -mb-4 flex flex-none flex-wrap items-center justify-between gap-2 border-t border-line bg-surface py-3 pr-14 pl-4 @max-[520px]:-bottom-2.5 @max-[520px]:-mx-2.5 @max-[520px]:-mb-2.5 @max-[520px]:py-2 @max-[520px]:pl-2.5"
>
  <p class={['min-w-0 flex-1 text-xs', block ? 'text-loss' : 'text-ink-muted']}>
    {block ?? 'Prepare your group for the encounter.'}
  </p>
  <label class="flex items-center gap-1.5 text-xs">
    <input type="checkbox" bind:checked={isPrivate} />
    Private — by invite only
  </label>
  <button
    type="button"
    class="h-9 rounded-md border border-focus bg-focus/15 px-4 text-sm font-semibold enabled:hover:bg-focus/25 disabled:border-line disabled:bg-transparent disabled:text-ink-muted"
    disabled={block !== null || adventurePages.isAskedForRoom(slotId)}
    onclick={() => adventurePages.createRoom(slotId, bossId, !isPrivate)}
  >
    Open a room
  </button>
</footer>
