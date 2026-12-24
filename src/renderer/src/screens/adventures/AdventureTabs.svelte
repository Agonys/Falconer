<script lang="ts">
  import HuntSwitch from '@renderer/screens/hunt/HuntSwitch.svelte';
  import { type AdventureTab, adventurePages } from '@renderer/stores/adventurePages.svelte';

  interface Props {
    characterId: string;
    slotId: string;
  }

  let { characterId, slotId }: Props = $props();

  const chosen = $derived(adventurePages.tab(characterId));

  function choose(tab: AdventureTab): void {
    if (tab === chosen) return;

    if (tab === 'bosses') adventurePages.showBosses(characterId, slotId);
    else adventurePages.showHunts(characterId);
  }
</script>

<HuntSwitch
  label="Adventures"
  options={[
    { value: 'hunts', text: 'Hunts' },
    { value: 'bosses', text: 'Bosses' },
  ]}
  {chosen}
  onChoose={choose}
/>
