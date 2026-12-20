<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import type { PreyMonster } from '@shared/views/Prey';

  interface Props {
    monster: PreyMonster;
    size?: number;
  }

  let { monster, size = 64 }: Props = $props();
</script>

<GameIcon
  src={outfitIconUrl(monster.outfitId, monster.outfitColors ?? undefined)}
  fallback={Skull}
  {size}
/>
