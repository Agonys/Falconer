<script lang="ts">
  import { uiIconUrl } from '@renderer/library/iconUrls';

  interface Props {
    /** Pixels. */
    size?: number;
  }

  let { size = 16 }: Props = $props();
</script>

<!-- A prey wildcard, as the game draws it: a large picture, so it's scaled smoothly. -->
<img src={uiIconUrl('prey-wildcard')} alt="cards" width={size} height={size} class="flex-none" />
