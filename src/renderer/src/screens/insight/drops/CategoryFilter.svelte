<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';

  interface Props {
    choices: Array<{ key: string; title: string; iconItemId: number }>;
    /** null: all. */
    active: string | null;
    onChoose: (category: string | null) => void;
  }

  let { choices, active, onChoose }: Props = $props();
</script>

<!-- A second click on the chosen one shows all again. -->
<fieldset class="flex min-w-0 flex-wrap gap-1" aria-label="Item categories">
  {#each choices as { key, title, iconItemId } (key)}
    <span class="group relative">
      <button
        type="button"
        class={[
          'grid size-8 place-items-center rounded-md border',
          active === key ? 'border-focus bg-surface-raised' : 'border-line hover:border-focus',
        ]}
        aria-label={title}
        aria-pressed={active === key}
        onclick={() => onChoose(active === key ? null : key)}
      >
        <GameIcon src={itemIconUrl(iconItemId)} fallback={Package} size={24} />
      </button>
      <span
        class="pointer-events-none absolute top-full left-1/2 z-20 mt-1 hidden -translate-x-1/2 rounded-md border border-line-strong bg-surface-raised px-2 py-1 text-xs whitespace-nowrap shadow-lg group-hover:block group-has-focus-visible:block"
        role="tooltip"
      >
        {title}
      </span>
    </span>
  {/each}
</fieldset>
