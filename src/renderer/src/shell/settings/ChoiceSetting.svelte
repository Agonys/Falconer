<script lang="ts">
  import type { ChoiceSettingDefinition } from './settingDefinitions';
  import { settingsStore } from './settingsStore.svelte';

  interface Props {
    setting: ChoiceSettingDefinition;
  }

  let { setting }: Props = $props();
</script>

<fieldset class="choices">
  <legend class="legend">{setting.label}</legend>
  {#each setting.options as option (option)}
    <button
      type="button"
      class="choice"
      aria-pressed={settingsStore.values[setting.key] === option}
      onclick={() => settingsStore.set(setting.key, option)}
    >
      {option}
    </button>
  {/each}
</fieldset>

<style>
  .choices {
    display: flex;
    flex: none;
    margin: 0;
    padding: 0;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius);
    overflow: hidden;
  }

  .legend {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .choice {
    padding: 4px 10px;
    border: 0;
    background: var(--surface-sunken);
    font-size: 12px;
  }

  .choice + .choice {
    border-left: 1px solid var(--border-strong);
  }

  .choice[aria-pressed='true'] {
    background: var(--focus);
    color: var(--surface);
    font-weight: 600;
  }
</style>
