<script lang="ts">
  import { abbreviateVocation, readGameVocation } from '@renderer/game/vocations';
  import { BUTTON } from '@renderer/screens/guild/classes';
  import { formatAgo } from '@renderer/screens/guild/formatAgo';
  import type { GuildApplication } from '@shared/views/Guild';

  interface Props {
    application: GuildApplication;
    now: number;
    onAnswer: (isAccepted: boolean) => void;
  }

  let { application, now, onAnswer }: Props = $props();

  const vocation = $derived(readGameVocation(application.vocation, application.level));
</script>

<li class="flex flex-col gap-1 border-t border-line py-2 first:border-t-0">
  <div class="flex flex-wrap items-center gap-2">
    <p class="min-w-0 flex-1 basis-32 truncate text-sm font-semibold">
      {application.name}
      <span class="text-xs font-normal text-ink-muted tabular-nums">
        {vocation === 'None' ? '' : abbreviateVocation(vocation)}
        Lv {application.level} · {formatAgo(application.at, now)}
      </span>
    </p>
    <button type="button" class={BUTTON} onclick={() => onAnswer(true)}>Accept</button>
    <button type="button" class={BUTTON} onclick={() => onAnswer(false)}>Decline</button>
  </div>
  {#if application.message}
    <p class="text-xs wrap-anywhere text-ink-muted">{application.message}</p>
  {/if}
</li>
