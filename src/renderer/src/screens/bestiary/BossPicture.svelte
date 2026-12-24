<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { characterIconUrl, outfitIconUrl } from '@renderer/library/iconUrls';
  import type { Boss } from '@shared/views/Bosstiary';

  interface Props {
    boss: Pick<Boss, 'outfitId' | 'outfitColors' | 'outfitAddons'>;
    size: number;
  }

  let { boss, size }: Props = $props();

  // A few bosses wear a player's outfit with addons, which only the player's picture draws.
  const src = $derived.by(() => {
    const { outfitId, outfitColors: colors, outfitAddons: addons } = boss;
    if (addons === 0) return outfitIconUrl(outfitId, colors ?? undefined);

    return characterIconUrl({ outfitId, colors, addons, mountId: null }, true, false);
  });
</script>

<GameIcon {src} fallback={Skull} {size} />
