<script lang="ts">
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { huntPages } from '@renderer/stores/huntPages.svelte';
  import type { HuntSummary } from '@shared/views/HuntSummary';

  interface Props {
    characterId: string;
    slotId: string;
    hunt: HuntSummary;
  }

  let { characterId, slotId, hunt }: Props = $props();
</script>

<!-- The hunt the character is in now: its details have "Leave hunt". -->
<button
  type="button"
  class="flex w-full items-center justify-between gap-3 rounded-lg border border-focus/60 bg-focus/10 px-3 py-2 text-left hover:border-focus"
  title="Open its details, to leave it"
  onclick={() => huntPages.open(characterId, slotId, hunt.id)}
>
  <span class="flex min-w-0 flex-col">
    <span class="text-xs text-ink-muted">Hunting now</span>
    <strong class="truncate">{hunt.name}</strong>
  </span>
  <span class="flex flex-none items-center gap-1 text-xs text-ink-muted">
    Details<ChevronRight size={14} aria-hidden="true" />
  </span>
</button>
