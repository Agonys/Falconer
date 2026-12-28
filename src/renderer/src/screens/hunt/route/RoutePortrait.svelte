<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import type { HuntSummary } from '@shared/views/HuntSummary';

  interface Props {
    /** Undefined for a hunt the list lacks. */
    hunt: HuntSummary | undefined;
    /** Pixels. */
    size: number;
  }

  let { hunt, size }: Props = $props();

  const face = $derived(hunt?.monsters[hunt.portraitIndex] ?? hunt?.monsters[0]);
</script>

<span class="flex shrink-0 items-center justify-center" aria-hidden="true">
  <GameIcon
    src={face ? outfitIconUrl(face.outfitId, face.outfitColors ?? undefined) : null}
    fallback={Skull}
    {size}
  />
</span>
