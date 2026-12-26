<script lang="ts">
  import type { DailyBossEntry } from '@shared/views/DailyBosses';
  import { describeRoomRefusal } from './describeRoomRefusal';

  interface Props {
    refusal: NonNullable<DailyBossEntry['refusal']>;
  }

  let { refusal }: Props = $props();
</script>

<!-- Stays at the bottom of the pane, over the screen's padding. -->
<footer
  class="sticky -bottom-4 -mx-4 mt-auto -mb-4 flex-none border-t border-line bg-surface px-4 py-3 @max-[520px]:-bottom-2.5 @max-[520px]:-mx-2.5 @max-[520px]:-mb-2.5 @max-[520px]:py-2 @max-[520px]:px-2.5"
>
  <p class="text-xs text-loss" role="alert">{describeRoomRefusal(refusal)}</p>
</footer>
