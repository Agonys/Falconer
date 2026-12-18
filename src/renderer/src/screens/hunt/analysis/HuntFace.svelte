<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import type { HuntMonster } from '@shared/views/HuntSummary';

  interface Props {
    monster: HuntMonster | null;
    size?: number;
  }

  let { monster, size = 32 }: Props = $props();
</script>

<GameIcon
  src={monster && outfitIconUrl(monster.outfitId, monster.outfitColors ?? undefined)}
  fallback={Skull}
  {size}
/>
