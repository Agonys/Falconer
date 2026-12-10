<script lang="ts">
  import type { Character } from '@renderer/types/character';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  /** Fake hunting places for the prototype. */
  const PLACES = ['Rat Den', 'Orc Fortress', 'Dragon Lair', 'Cyclops Camp', 'Banshee Tower'];
</script>

<p class="text-ink-muted">
  {character.name} is <strong>{character.activity.toLowerCase()}</strong> at
  <strong>{character.place}</strong>.
</p>

<ul class="flex flex-col gap-1">
  {#each PLACES as place (place)}
    <li
      class={[
        'flex items-center justify-between rounded-md border bg-surface-raised px-2.5 py-1.5 @max-[520px]:px-2 @max-[520px]:py-1',
        place === character.place ? 'border-mode-minimal' : 'border-line',
      ]}
    >
      <span>{place}</span>
      <button
        type="button"
        class="rounded border border-line bg-surface px-2 py-0.5"
        disabled
        title="Prototype: nothing is sent"
      >
        Hunt here
      </button>
    </li>
  {/each}
</ul>
