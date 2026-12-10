<script lang="ts">
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import type { ToggleSettingDefinition } from '@renderer/types/settings';

  interface Props {
    setting: ToggleSettingDefinition;
  }

  let { setting }: Props = $props();

  const isOn = $derived(settingsStore.values[setting.key] === true);
</script>

<button
  type="button"
  class={[
    'relative h-5 w-9 flex-none rounded-full border transition-colors duration-120',
    isOn ? 'border-focus bg-focus' : 'border-line-strong bg-surface-sunken',
  ]}
  role="switch"
  aria-checked={isOn}
  aria-label={setting.label}
  onclick={() => settingsStore.set(setting.key, !isOn)}
>
  <span
    class={[
      'absolute top-0.5 left-0.5 size-3.5 rounded-full transition-transform duration-120',
      isOn ? 'translate-x-4 bg-surface' : 'bg-ink',
    ]}
  ></span>
</button>
