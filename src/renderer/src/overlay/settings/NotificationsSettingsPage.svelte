<script lang="ts">
  import Play from '@lucide/svelte/icons/play';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import Upload from '@lucide/svelte/icons/upload';
  import { Logger } from '@renderer/utils/Logger';
  import { playSound } from '@renderer/utils/playSound';
  import { IN_APP_NOTIFICATION_KINDS } from '@shared/notifications/inAppNotifications';
  import {
    DEFAULT_NOTIFICATIONS,
    NOTIFICATION_EVENTS,
    type NotificationEventId,
    type NotificationEventSettings,
    type NotificationSettings,
    soundName,
    soundVolume,
    VOLUME_MAX,
    VOLUME_MIN,
  } from '@shared/settings/notificationSettings';
  import RangeSetting from './RangeSetting.svelte';
  import SettingsSection from './SettingsSection.svelte';
  import Switch from './Switch.svelte';
  import ToggleSetting from './ToggleSetting.svelte';

  interface Props {
    settings: NotificationSettings;
    onChange(change: Partial<NotificationSettings>): void;
  }

  let { settings, onChange }: Props = $props();

  /** A volume slider being dragged: shown, and kept once let go. */
  let dragged = $state<{ eventId: NotificationEventId; volume: number } | null>(null);

  const iconButton =
    'grid size-7 shrink-0 place-items-center rounded-md text-ink-muted hover:bg-line hover:text-ink';

  function changeEvent(eventId: NotificationEventId, change: Partial<NotificationEventSettings>) {
    const event = { ...settings.events[eventId], ...change };
    onChange({ events: { ...settings.events, [eventId]: event } });
  }

  async function preview(eventId: NotificationEventId): Promise<void> {
    const { sound, volume: eventVolume } = settings.events[eventId];
    const volume = soundVolume(settings.masterVolume, eventVolume);
    if (sound.kind === 'built-in') {
      playSound({ kind: 'built-in', id: sound.id, volume });
      return;
    }

    const bytes = await window.falconer.invoke('overlay:read-sound', { file: sound.file });
    if (bytes) playSound({ kind: 'bytes', bytes, volume });
    else Logger.warn(`custom sound ${sound.file} is gone`);
  }

  async function chooseSound(eventId: NotificationEventId): Promise<void> {
    const sound = await window.falconer.invoke('overlay:choose-sound', { eventId });
    if (sound) changeEvent(eventId, { sound });
  }
</script>

<SettingsSection title="In the app">
  {#each IN_APP_NOTIFICATION_KINDS as { id, title, description } (id)}
    <ToggleSetting
      {title}
      description="{description} A card at the top right of its pane, with no sound."
      isOn={settings.inApp[id]}
      onToggle={(isOn) => onChange({ inApp: { ...settings.inApp, [id]: isOn } })}
    />
  {/each}
</SettingsSection>

<SettingsSection title="Sound">
  <RangeSetting
    title="Master volume"
    description="Every notification sound plays at its own volume times this one."
    value={settings.masterVolume}
    min={VOLUME_MIN}
    max={VOLUME_MAX}
    step={5}
    unit="%"
    onChange={(masterVolume) => onChange({ masterVolume })}
  />
</SettingsSection>

<SettingsSection title="While you're away">
  <p class="px-4 py-3 text-xs text-ink-muted">
    A system notification and its sound when a character heads back to the city (once for all your
    game views) or has a daily reward to claim.
  </p>

  {#each NOTIFICATION_EVENTS as event (event.id)}
    {@const current = settings.events[event.id]}
    {@const shownVolume = dragged?.eventId === event.id ? dragged.volume : current.volume}
    <div class="flex items-center gap-3 px-4 py-3">
      <div class="min-w-0 flex-1">
        <h4 class="text-[13px] font-semibold">{event.label}</h4>
        <p class="mt-[3px] text-xs text-ink-muted">{event.description}</p>
        <p class="mt-[7px] truncate font-mono text-xs text-ink-muted">
          {soundName(current.sound)}
        </p>
      </div>

      <label class={['flex items-center gap-2', !current.isOn && 'opacity-50']}>
        <input
          type="range"
          class="w-24 accent-focus"
          min={VOLUME_MIN}
          max={VOLUME_MAX}
          step="5"
          value={shownVolume}
          aria-label="{event.label} volume"
          aria-valuetext="{shownVolume}%"
          oninput={(change) => (dragged = { eventId: event.id, volume: change.currentTarget.valueAsNumber })}
          onchange={(change) => {
            dragged = null;
            changeEvent(event.id, { volume: change.currentTarget.valueAsNumber });
          }}
        />
        <span class="w-9 text-right text-xs text-ink tabular-nums">{shownVolume}%</span>
      </label>

      <div class="flex items-center">
        <button
          type="button"
          class={iconButton}
          title="Play it"
          aria-label="Play the {event.label} sound"
          onclick={() => void preview(event.id)}
        >
          <Play size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          class={iconButton}
          title="Use your own sound (ogg, mp3, wav, flac, opus; up to 5 MB)"
          aria-label="Choose a sound for {event.label}"
          onclick={() => void chooseSound(event.id)}
        >
          <Upload size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          class={[iconButton, current.sound.kind === 'built-in' && 'invisible']}
          title="Back to {soundName(DEFAULT_NOTIFICATIONS.events[event.id].sound)}"
          aria-label="Back to the app's sound for {event.label}"
          disabled={current.sound.kind === 'built-in'}
          onclick={() => changeEvent(event.id, { sound: DEFAULT_NOTIFICATIONS.events[event.id].sound })}
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
      </div>

      <Switch
        isOn={current.isOn}
        label={event.label}
        onToggle={(isOn) => changeEvent(event.id, { isOn })}
      />
    </div>
  {/each}
</SettingsSection>
