<script lang="ts">
  import Activity from '@lucide/svelte/icons/activity';
  import BellRing from '@lucide/svelte/icons/bell-ring';
  import FolderOpen from '@lucide/svelte/icons/folder-open';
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

  function sampleInAppNotification(): void {
    window.falconer
      .invoke('overlay:sample-in-app-notification', null)
      .catch((error: unknown) => Logger.error('sample in-app notification failed', error));
  }

  function openRecordings(): void {
    window.falconer
      .invoke('overlay:open-recordings', null)
      .catch((error: unknown) => Logger.error('recordings folder not opened', error));
  }

  let traceStatus = $state<'idle' | 'recording' | 'saved' | 'failed'>('idle');

  function recordTrace(): void {
    traceStatus = 'recording';
    window.falconer
      .invoke('overlay:record-trace', null)
      .then((file) => {
        traceStatus = file ? 'saved' : 'failed';
      })
      .catch((error: unknown) => {
        traceStatus = 'failed';
        Logger.error('performance trace failed', error);
      });
  }

  const TRACE_LABELS = {
    idle: 'Record 10 s',
    recording: 'Recording…',
    saved: 'Saved: record again',
    failed: 'Failed: try again',
  };

  const button =
    'flex h-7 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-2.5 text-xs text-ink hover:border-focus';
</script>

<SettingsSection title="Logging">
  <ToggleSetting
    title="Debug log"
    description="Also writes the details only worth reading while following a problem (Alt and pane arranging, skipped notifications…) to logs/recent.log. Run from source, they're always written."
    isOn={settings.debugLog}
    onToggle={(debugLog) => onChange({ debugLog })}
  />
</SettingsSection>

<SettingsSection title="Performance">
  <SettingRow
    title="Performance trace"
    description="Records what Chromium does to draw each frame, in every page and the GPU process, for the next 10 seconds, to logs/traces/. Switch slots meanwhile; open the file in ui.perfetto.dev."
  >
    <button
      type="button"
      class={button}
      disabled={traceStatus === 'recording'}
      onclick={recordTrace}
    >
      <Activity size={14} aria-hidden="true" />
      {TRACE_LABELS[traceStatus]}
    </button>
  </SettingRow>
</SettingsSection>

<SettingsSection title="Game messages">
  <ToggleSetting
    title="Record game messages"
    description="Every message between each game view and the game's server, both ways, to logs/messages/: a new file each time it's turned on. Tickets and other secrets are left out; very frequent messages (moves, vitals) are thinned out after the first 300. For pnpm message-catalog, which lists what each message holds and which are still missing."
    isOn={settings.recordMessages}
    onToggle={(recordMessages) => onChange({ recordMessages })}
  />
  <SettingRow title="Recordings" description="The folder with the recorded messages.">
    <button type="button" class={button} onclick={openRecordings}>
      <FolderOpen size={14} aria-hidden="true" />
      Open folder
    </button>
  </SettingRow>
</SettingsSection>

<SettingsSection title="Notifications">
  <SettingRow
    title="Test notification"
    description="Shows a sample &quot;Out of capacity&quot; notification and plays its sound, as set in Notifications: nothing while it's off there."
  >
    <button type="button" class={button} onclick={testNotification}>
      <BellRing size={14} aria-hidden="true" />
      Send
    </button>
  </SettingRow>
  <SettingRow
    title="Sample in-app notification"
    description="A &quot;Level up&quot; card in the focused pane, seen once Settings is closed: nothing while Level up is off in Notifications."
  >
    <button type="button" class={button} onclick={sampleInAppNotification}>
      <BellRing size={14} aria-hidden="true" />
      Show
    </button>
  </SettingRow>
</SettingsSection>
