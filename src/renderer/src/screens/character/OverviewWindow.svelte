<script lang="ts">
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { buildCharacterBars } from './buildCharacterBars';
  import { buildStaticCharacterBars } from './buildStaticCharacterBars';
  import CharacterAttributes from './CharacterAttributes.svelte';
  import CharacterPicture from './CharacterPicture.svelte';
  import CharacterStatBars from './CharacterStatBars.svelte';
  import CharacterSwitcher from './CharacterSwitcher.svelte';
  import { describeAccount } from './describeAccount';
  import { describeTwitchBonus } from './describeTwitchBonus';
  import StaticAttributes from './StaticAttributes.svelte';
  import StaticStatBars from './StaticStatBars.svelte';
  import StaticTwitchBox from './StaticTwitchBox.svelte';
  import TwitchPlayerRow from './TwitchPlayerRow.svelte';

  const CLOCK_MS = 1000;

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const inGame = $derived(slotId ? workspace.inGame[slotId] : null);
  const stats = $derived(inGame?.stats ?? null);
  const sheet = $derived(slotId ? ownViews.get(slotId, 'sheet') : null);
  // A magic shield runs out by itself, without a message saying so.
  let now = $state(Date.now());
  $effect(() => {
    const timer = setInterval(() => (now = Date.now()), CLOCK_MS);

    return () => clearInterval(timer);
  });

  const bars = $derived(
    stats
      ? buildCharacterBars(stats, character.level, inGame?.manaShield ?? null, now)
      : [],
  );
  const isStatic = $derived(workspace.staticLayoutCharacterIds.includes(character.id));
  const gold = $derived(sheet?.gold ?? null);
  const account = $derived(
    describeAccount(inGame?.isPremium ?? null, sheet?.premiumEndsAt ?? null, Date.now()),
  );
</script>

<div class="flex items-center gap-3">
  <CharacterPicture name={character.name} outfit={sheet?.outfit ?? null} isFramed={isStatic} />
  <dl class="grid min-w-0 grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
    <dt class="text-ink-muted">Name</dt>
    <dd class="truncate font-semibold">{character.name}</dd>
    <dt class="text-ink-muted">Class</dt>
    <dd class="truncate">{character.vocation === 'None' ? '—' : character.vocation}</dd>
    <dt class="text-ink-muted">Level</dt>
    <dd>{character.level ?? '—'}</dd>
    <dt class="text-ink-muted">Account</dt>
    <dd class={[isStatic && 'truncate']} title={account}>{account}</dd>
    <dt class="text-ink-muted">Gold</dt>
    <dd class={['font-mono', isStatic && 'truncate']}>
      {gold === null ? '—' : gold.toLocaleString()}
    </dd>
  </dl>
</div>

{#if slotId}
  <CharacterSwitcher {slotId} {character} />
{/if}

{#if isStatic}
  <StaticStatBars name={character.name} bars={buildStaticCharacterBars(bars)} />
  <StaticAttributes
    attributes={sheet?.attributes ?? null}
    level={character.level}
    party={inGame?.party ?? null}
    twitchBonusIds={sheet?.twitchBonusIds ?? []}
  />
  <StaticTwitchBox {character} />
{:else}
  <CharacterStatBars name={character.name} {bars} />

  {#if sheet?.attributes}
    <CharacterAttributes
      attributes={sheet.attributes}
      level={character.level}
      party={inGame?.party ?? null}
    />
  {/if}

  {#if sheet && sheet.twitchBonusIds.length > 0}
    <ul class="flex flex-wrap gap-1" aria-label="Twitch bonuses">
      {#each sheet.twitchBonusIds as id (id)}
        <li class="rounded border border-twitch px-1.5 py-0.5 text-xs text-twitch">
          {describeTwitchBonus(id)}
        </li>
      {/each}
    </ul>
  {/if}

  <TwitchPlayerRow {character} />
{/if}
