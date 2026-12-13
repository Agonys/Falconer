<script lang="ts">
  import BellRing from '@lucide/svelte/icons/bell-ring';
  import { Logger } from '@renderer/utils/Logger';
  import type { DevModeSettings } from '@shared/settings/AppSettings';
  import SettingRow from './SettingRow.svelte';
  import SettingsSection from './SettingsSection.svelte';
  import ToggleSetting from './ToggleSetting.svelte';

  interface Props {
    settings: DevModeSettings;
    onChange(change: Partial<DevModeSettings>): void;
  }

  let { settings, onChange }: Props = $props();

  function testNotification(): void {
    window.falconer
      .invoke('overlay:test-notification', null)
      .catch((error: unknown) => Logger.error('test notification failed', error));
  }
</script>

<SettingsSection title="Logging">
  <ToggleSetting
    title="Debug log"
    description="Also writes the details only worth reading while following a problem (Alt and pane arranging, skipped notifications…) to logs/recent.log. Run from source, they're always written."
    isOn={settings.debugLog}
    onToggle={(debugLog) => onChange({ debugLog })}
  />
</SettingsSection>

<SettingsSection title="Notifications">
  <SettingRow
    title="Test notification"
    description="Shows a sample &quot;Out of capacity&quot; notification and plays its sound, as set in Notifications: nothing while it's off there."
  >
    <button
      type="button"
      class="flex h-7 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-2.5 text-xs text-ink hover:border-focus"
      onclick={testNotification}
    >
      <BellRing size={14} aria-hidden="true" />
      Send
    </button>
  </SettingRow>
</SettingsSection>
