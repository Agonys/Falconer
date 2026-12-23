<script lang="ts">
  import { isExpeditionDone } from '@renderer/screens/character/expeditionThresholds';
  import LoadingPanel from '@renderer/screens/loading/LoadingPanel.svelte';
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { guildViews } from '@renderer/stores/guildViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import type { GuildAction } from '@shared/views/Guild';
  import GuildChat from './GuildChat.svelte';
  import GuildHeader from './GuildHeader.svelte';
  import GuildPromptWindow from './GuildPromptWindow.svelte';
  import GuildTabs, { type GuildTabId } from './GuildTabs.svelte';
  import type { GuildClicks, GuildPrompt } from './guildPrompt';
  import ManageTab from './manage/ManageTab.svelte';
  import OverviewTab from './OverviewTab.svelte';
  import OfferingsTab from './offerings/OfferingsTab.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  /** Times are shown in minutes. */
  const TICK_MS = 30_000;
  const NOT_SENT = 'Nothing was sent: the guild changed meanwhile. Look again.';

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const view = $derived(slotId ? guildViews.get(slotId) : null);
  const guild = $derived(view?.guild);
  const expeditions = $derived((slotId && characterSheets.get(slotId)?.expeditions) || null);
  const openExpeditions = $derived(
    expeditions?.assignments.filter((expedition) => !isExpeditionDone(expedition)).length ?? 0,
  );

  let now = $state(Date.now());
  let tab = $state<GuildTabId>('overview');
  let prompt = $state.raw<GuildPrompt | null>(null);
  /** How many answers had come by the last click; null before one, or once a tab was changed. */
  let noticesSeen = $state<number | null>(null);
  let isNotSent = $state(false);

  /** The game's answer to the last click, never one that came before it. */
  const notice = $derived.by(() => {
    if (isNotSent) return { text: NOT_SENT, isRefusal: true };
    if (noticesSeen === null || !view?.notice || view.notice.count <= noticesSeen) return null;

    return view.notice;
  });

  $effect(() => {
    if (slotId && !guildViews.get(slotId)) guildViews.load(slotId);
  });

  $effect(() => {
    const timer = setInterval(() => (now = Date.now()), TICK_MS);

    return () => clearInterval(timer);
  });

  // A new view: "now" moves at once, not at the next tick.
  $effect(() => {
    if (view) now = Date.now();
  });

  async function send(action: GuildAction): Promise<void> {
    if (!slotId) return;

    noticesSeen = view?.notice?.count ?? 0;
    isNotSent = false;
    isNotSent = !(await guildViews.act(slotId, action));
  }

  const clicks: GuildClicks = {
    send: (action) => void send(action),
    ask: (asked) => (prompt = asked),
  };

  /** The click that opens the chat or the history the first time asks the game for it. */
  function choose(next: GuildTabId): void {
    if (next === tab) return;

    tab = next;
    noticesSeen = null;
    isNotSent = false;
    if (next === 'chat' && !view?.chat) clicks.send({ type: 'read-chat' });
    if (next === 'manage' && guild?.can.readLog && !view?.log) clicks.send({ type: 'read-log' });
  }

  function confirm(action: GuildAction): void {
    prompt = null;
    clicks.send(action);
  }
</script>

{#if !view}
  <LoadingPanel {slotId} awaited="the guild" />
{:else if !guild}
  <p class="text-sm text-ink-muted">
    {#if view.isInGuild}
      The game told the guild in a way this version of the app can't read. The game's own page has
      it.
    {:else}
      {character.name} is in no guild. Invitations, the guild list and founding one are in the
      game's own page.
    {/if}
  </p>
{:else}
  <!--
    The chat keeps to the pane, and its lines scroll; the other tabs scroll with the screen, their
    end clear of the pane's round Twitch button.
  -->
  <div class={['@container flex flex-1 flex-col gap-3', tab === 'chat' ? 'min-h-0' : 'pb-7']}>
    <GuildHeader {guild} {clicks} />
    <GuildTabs
      chosen={tab}
      {openExpeditions}
      applications={guild.can.answerApplications ? guild.applications.length : 0}
      onChoose={choose}
    />
    {#if notice}
      <p class={['text-xs', notice.isRefusal ? 'text-loss' : 'text-gain']} role="status">
        {notice.text}
      </p>
    {/if}

    {#if tab === 'overview'}
      <OverviewTab {guild} {expeditions} {now} {clicks} />
    {:else if tab === 'offerings'}
      <OfferingsTab {guild} {expeditions} {now} {clicks} />
    {:else if tab === 'chat'}
      <GuildChat lines={view.chat} {clicks} />
    {:else}
      <ManageTab {guild} log={view.log} {now} {clicks} />
    {/if}
  </div>

  {#if prompt}
    <GuildPromptWindow {prompt} onConfirm={confirm} onClose={() => (prompt = null)} />
  {/if}
{/if}
