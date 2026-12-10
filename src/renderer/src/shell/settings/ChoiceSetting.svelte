<script lang="ts">
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import type { ChoiceSettingDefinition } from '@renderer/types/settings';

  interface Props {
    setting: ChoiceSettingDefinition;
  }

  let { setting }: Props = $props();
</script>

<fieldset class="flex flex-none overflow-hidden rounded-md border border-line-strong">
  <legend class="sr-only">{setting.label}</legend>
  {#each setting.options as option (option)}
    <button
      type="button"
      class="bg-surface-sunken px-2.5 py-1 text-xs not-first:border-l not-first:border-line-strong aria-pressed:bg-focus aria-pressed:font-semibold aria-pressed:text-surface"
      aria-pressed={settingsStore.values[setting.key] === option}
      onclick={() => settingsStore.set(setting.key, option)}
    >
      {option}
    </button>
  {/each}
</fieldset>
