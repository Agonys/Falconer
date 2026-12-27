<script lang="ts">
  import HuntSwitch from '@renderer/screens/hunt/HuntSwitch.svelte';
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import { adventureSubTabs } from './adventureSubTabs';

  interface Props {
    characterId: string;
  }

  let { characterId }: Props = $props();

  const subTabs = $derived(adventureSubTabs[adventurePages.tab(characterId)]);
  const chosenId = $derived(subTabs.find((subTab) => subTab.isChosen(characterId))?.id ?? '');
  let holder = $state<HTMLDivElement>();

  function choose(id: string): void {
    if (id === chosenId) return;

    const scrollTop = holder?.closest('[data-screen-scroll]')?.scrollTop ?? 0;
    subTabs.find((subTab) => subTab.id === id)?.show(characterId, scrollTop);
  }
</script>

<!-- At the top left of its page, in the page's own first row. -->
<div class="contents" bind:this={holder}>
  <HuntSwitch
    label="Adventures view"
    options={subTabs.map(({ id, title }) => ({ value: id, text: title }))}
    chosen={chosenId}
    onChoose={choose}
  />
</div>
