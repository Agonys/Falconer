<script lang="ts">
  import HuntSwitch from '@renderer/screens/hunt/HuntSwitch.svelte';
  import LoadingPanel from '@renderer/screens/loading/LoadingPanel.svelte';
  import { type BestiaryTab, bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import type { Character } from '@renderer/types/character';
  import BestiaryProgressCard from './BestiaryProgressCard.svelte';
  import BestiaryTiles from './BestiaryTiles.svelte';
  import BosstiaryView from './BosstiaryView.svelte';
  import { listBestiaryMonsters } from './listBestiaryMonsters';
  import MonsterDetail from './MonsterDetail.svelte';
  import NotLoaded from './NotLoaded.svelte';

  interface Props {
    character: Character;
    slotId: string;
  }

  let { character, slotId }: Props = $props();

  const page = $derived(bestiaryPages.get(character.id));
  const sheet = $derived(characterSheets.get(slotId));
  const bestiary = $derived(sheet?.bestiary ?? null);
  const monsters = $derived(
    cyclopedia.all ? listBestiaryMonsters(cyclopedia.all.monsters, bestiary) : null,
  );
  const openMonster = $derived(monsters?.find(({ id }) => id === page.monsterId) ?? null);

  // Everything here comes by itself but the Cyclopedia and the bosses, each asked by a click.
  $effect(() => {
    if (!characterSheets.get(slotId)) characterSheets.load(slotId);
  });

  function chooseTab(tab: BestiaryTab): void {
    if (tab === page.tab) return;

    bestiaryPages.change(character.id, { tab });
    if (tab === 'bosstiary') bestiaryPages.loadBosses(slotId);
    else if (!cyclopedia.all) bestiaryPages.loadMonsters(slotId);
  }
</script>

{#if page.tab === 'bestiary' && openMonster}
  {#key openMonster.id}
    <MonsterDetail
      characterId={character.id}
      characterName={character.name}
      {slotId}
      monster={openMonster}
      onBack={() => bestiaryPages.change(character.id, { monsterId: null })}
    />
  {/key}
{:else}
  <div class="flex flex-none flex-wrap items-center gap-3 @max-[520px]:gap-2">
    <HuntSwitch
      label="Records"
      options={[
        { value: 'bestiary', text: 'Bestiary' },
        { value: 'bosstiary', text: 'Bosstiary' },
      ]}
      chosen={page.tab}
      onChoose={chooseTab}
    />
    {#if page.tab === 'bestiary' && bestiary?.progress}
      <BestiaryProgressCard progress={bestiary.progress} />
    {/if}
  </div>
  {#if page.tab === 'bosstiary'}
    <BosstiaryView {slotId} bosstiary={sheet?.bosstiary ?? null} />
  {:else if !bestiary}
    <LoadingPanel {slotId} awaited="the bestiary" />
  {:else if monsters}
    <BestiaryTiles characterId={character.id} {monsters} />
  {:else}
    <NotLoaded
      what="the monsters"
      isAsked={cyclopedia.isAsked(slotId)}
      onLoad={() => bestiaryPages.loadMonsters(slotId)}
    />
  {/if}
{/if}
