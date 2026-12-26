<script lang="ts">
  import { socialClicks } from '@renderer/clicks/socialClicks';
  import ContextMenu from '@renderer/components/ContextMenu.svelte';
  import LoadingPanel from '@renderer/screens/loading/LoadingPanel.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import type { PartyAction, SocialAction } from '@shared/views/Social';
  import FriendRow from './FriendRow.svelte';
  import { matchesSearch } from './matchesSearch';
  import PartyCard from './PartyCard.svelte';
  import SocialCard from './SocialCard.svelte';
  import { sortFriends } from './sortFriends';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  type CardId = 'friends' | 'ignored' | 'party';
  /** The lists a name can be removed from. */
  type ListId = Exclude<CardId, 'party'>;

  /** "Last seen" counts in minutes. */
  const TICK_MS = 30_000;

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const view = $derived(slotId ? ownViews.get(slotId, 'social') : null);

  let now = $state(Date.now());
  let friendSearch = $state('');
  let ignoredSearch = $state('');
  /** The last click's card, and how many refusals had come by then. */
  let asked = $state.raw<{ card: CardId; refusals: number } | null>(null);
  let menu = $state.raw<{ card: ListId; name: string; point: { x: number; y: number } } | null>(
    null,
  );

  const friends = $derived(sortFriends(view?.friends ?? []));
  const shownFriends = $derived(
    friends.filter((friend) => matchesSearch(friend.name, friendSearch)),
  );
  const onlineCount = $derived(friends.filter((friend) => friend.isOnline).length);
  const ignored = $derived((view?.ignored ?? []).toSorted((a, b) => a.localeCompare(b)));
  const shownIgnored = $derived(ignored.filter((name) => matchesSearch(name, ignoredSearch)));

  $effect(() => {
    if (slotId && !ownViews.get(slotId, 'social')) ownViews.load(slotId, 'social');
  });

  $effect(() => {
    const timer = setInterval(() => (now = Date.now()), TICK_MS);

    return () => clearInterval(timer);
  });

  // A new list: "now" moves at once, not at the next tick.
  $effect(() => {
    if (view) now = Date.now();
  });

  function send(card: CardId, action: SocialAction): void {
    if (!slotId) return;

    asked = { card, refusals: view?.refusal?.count ?? 0 };
    socialClicks.act(slotId, action);
  }

  function refusalFor(card: CardId): string | null {
    const refusal = view?.refusal;
    if (!refusal || asked?.card !== card || refusal.count <= asked.refusals) return null;

    return refusal.text;
  }

  function openMenu(event: MouseEvent, card: ListId, name: string): void {
    event.preventDefault();
    menu = { card, name, point: { x: event.clientX, y: event.clientY } };
  }

  function remove(): void {
    if (!menu) return;

    const type = menu.card === 'friends' ? 'friend-remove' : 'ignore-remove';
    send(menu.card, { type, name: menu.name });
    menu = null;
  }
</script>

{#snippet emptyRow(text: string)}
  <li class="py-1.5 text-xs text-ink-muted">{text}</li>
{/snippet}

{#if view?.friends || view?.ignored}
  <div class="@container flex min-h-0 flex-1 flex-col">
    <!--
      Narrower than 560 px one column, which the screen scrolls; then Friends beside Party over
      Ignored; from 880 px the three side by side. The wrapper only holds a column in the middle one.
    -->
    <div
      class="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(8rem,max-content)_max-content_minmax(8rem,max-content)] content-start items-start gap-3 @min-[560px]:grid-cols-2 @min-[560px]:grid-rows-[minmax(0,1fr)] @min-[880px]:grid-cols-[minmax(0,6fr)_minmax(0,5fr)_minmax(0,6fr)] @max-[520px]:gap-2"
    >
      <SocialCard
        title="Friends"
        summary={view.friends ? `${onlineCount} of ${friends.length} online` : ''}
        refusal={refusalFor('friends')}
        bind:search={friendSearch}
        onAdd={(name) => send('friends', { type: 'friend-add', name })}
      >
        {#each shownFriends as friend (friend.name)}
          <FriendRow
            {friend}
            {now}
            onInvite={() => send('friends', { type: 'party-invite', name: friend.name })}
            onMenu={(event) => openMenu(event, 'friends', friend.name)}
          />
        {:else}
          {#if !view.friends}
            {@render emptyRow("The game hasn't listed them yet.")}
          {:else}
            {@render emptyRow(friends.length === 0 ? 'No friends yet.' : 'No friend matches.')}
          {/if}
        {/each}
      </SocialCard>

      <div
        class="contents @min-[560px]:flex @min-[560px]:max-h-full @min-[560px]:min-h-0 @min-[560px]:flex-col @min-[560px]:gap-3 @min-[560px]:overflow-auto @min-[880px]:contents"
      >
        <!-- Ignored comes second when the three stand side by side. -->
        <div
          class="flex min-h-0 flex-col @min-[560px]:max-h-full @min-[560px]:flex-none @min-[880px]:order-2"
        >
          <PartyCard
            party={view.party}
            refusal={refusalFor('party')}
            onAction={(action: PartyAction) => send('party', action)}
          />
        </div>

        <div class="flex min-h-32 flex-col @min-[880px]:order-1 @min-[880px]:max-h-full">
      <SocialCard
        title="Ignored"
        summary={view.ignored ? `${ignored.length}` : ''}
        refusal={refusalFor('ignored')}
        bind:search={ignoredSearch}
        onAdd={(name) => send('ignored', { type: 'ignore-add', name })}
      >
        {#each shownIgnored as name (name)}
          <li class="flex min-h-8 border-t border-line first:border-t-0">
            <button
              type="button"
              class="min-w-0 flex-1 cursor-default truncate text-left"
              title="Right-click to remove"
              aria-haspopup="menu"
              oncontextmenu={(event) => openMenu(event, 'ignored', name)}
            >
              {name}
            </button>
          </li>
        {:else}
          {#if !view.ignored}
            {@render emptyRow("The game hasn't listed them yet.")}
          {:else}
            {@render emptyRow(ignored.length === 0 ? 'Nobody is ignored.' : 'No name matches.')}
          {/if}
        {/each}
      </SocialCard>
        </div>
      </div>
    </div>
  </div>

  {#if menu}
    <ContextMenu
      label={menu.name}
      entries={[{ label: 'Remove', onChoose: remove }]}
      point={menu.point}
      onClose={() => (menu = null)}
    />
  {/if}
{:else}
  <LoadingPanel {slotId} awaited="the friends list" />
{/if}
