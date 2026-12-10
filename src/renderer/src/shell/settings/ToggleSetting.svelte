<script lang="ts">
  import type { ToggleSettingDefinition } from './settingDefinitions';
  import { settingsStore } from './settingsStore.svelte';

  interface Props {
    setting: ToggleSettingDefinition;
  }

  let { setting }: Props = $props();

  const isOn = $derived(settingsStore.values[setting.key] === true);
</script>

<button
  type="button"
  class="switch"
  class:on={isOn}
  role="switch"
  aria-checked={isOn}
  aria-label={setting.label}
  onclick={() => settingsStore.set(setting.key, !isOn)}
>
  <span class="knob"></span>
</button>

<style>
  .switch {
    position: relative;
    flex: none;
    width: 36px;
    height: 20px;
    padding: 0;
    border: 1px solid var(--border-strong);
    border-radius: 999px;
    background: var(--surface-sunken);
    transition: background 120ms;
  }

  .switch.on {
    border-color: var(--focus);
    background: var(--focus);
  }

  .knob {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--ink);
    transition: transform 120ms;
  }

  .switch.on .knob {
    transform: translateX(16px);
    background: var(--surface);
  }
</style>
