<script lang="ts">
  import type { GeneralSettings } from '@shared/settings/AppSettings';
  import SettingsSection from './SettingsSection.svelte';
  import ToggleSetting from './ToggleSetting.svelte';

  interface Props {
    settings: GeneralSettings;
    onChange(change: Partial<GeneralSettings>): void;
  }

  let { settings, onChange }: Props = $props();
</script>

<SettingsSection title="App">
  <ToggleSetting
    title="Ask before closing"
    description="Asks before the app closes: every game view closes with it, and free accounts stop playing. Turned off by &quot;Don't ask again&quot;."
    isOn={settings.askBeforeClosing}
    onToggle={(askBeforeClosing) => onChange({ askBeforeClosing })}
  />
</SettingsSection>
