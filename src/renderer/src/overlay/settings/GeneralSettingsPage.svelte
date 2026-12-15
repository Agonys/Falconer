<script lang="ts">
  import type { GeneralSettings } from '@shared/settings/AppSettings';
  import type { RestartSettingKey } from '@shared/settings/restartSettings';
  import SettingsSection from './SettingsSection.svelte';
  import ToggleSetting from './ToggleSetting.svelte';

  interface Props {
    settings: GeneralSettings;
    onChange(change: Partial<GeneralSettings>): void;
    /** Saved, but the app runs with the other value until it restarts. */
    pendingRestart: RestartSettingKey[];
    onRestart(): void;
  }

  let { settings, onChange, pendingRestart, onRestart }: Props = $props();
</script>

<SettingsSection title="App">
  <ToggleSetting
    title="Ask before closing"
    description="Asks before the app closes: every game view closes with it, and free accounts stop playing. Turned off by &quot;Don't ask again&quot;."
    isOn={settings.askBeforeClosing}
    onToggle={(askBeforeClosing) => onChange({ askBeforeClosing })}
  />
  <ToggleSetting
    title="Low-end device mode"
    description="Smaller image and graphics caches: about half the memory with four game views. Turning it off may make the game smoother on a strong computer. Read when the app starts."
    isOn={settings.lowEndDeviceMode}
    restart={{ isPending: pendingRestart.includes('lowEndDeviceMode'), onRestart }}
    onToggle={(lowEndDeviceMode) => onChange({ lowEndDeviceMode })}
  />
</SettingsSection>
