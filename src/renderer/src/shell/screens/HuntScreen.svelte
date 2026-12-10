<script lang="ts">
  import type { Character } from '../types';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  /** Fake hunting places for the prototype. */
  const PLACES = ['Rat Den', 'Orc Fortress', 'Dragon Lair', 'Cyclops Camp', 'Banshee Tower'];
</script>

<p class="current">
  {character.name} is <strong>{character.activity.toLowerCase()}</strong> at
  <strong>{character.place}</strong>.
</p>

<ul class="places">
  {#each PLACES as place (place)}
    <li class="place" class:current-place={place === character.place}>
      <span>{place}</span>
      <button type="button" disabled title="Prototype: nothing is sent">Hunt here</button>
    </li>
  {/each}
</ul>

<style>
  .current {
    margin: 0;
    color: var(--ink-muted);
  }

  .places {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .place {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 10px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface-raised);
  }

  .current-place {
    border-color: var(--mode-minimal);
  }

  button {
    padding: 2px 8px;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--surface);
  }

  @container (max-width: 520px) {
    .place {
      padding: 4px 8px;
    }
  }
</style>
