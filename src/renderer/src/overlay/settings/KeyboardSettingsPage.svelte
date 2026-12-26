<script lang="ts">
  import { checkKeyChord } from '@shared/keyboard/checkKeyChord';
  import { formatKeyChord } from '@shared/keyboard/formatKeyChord';
  import type { KeyChord } from '@shared/keyboard/KeyChord';
  import { SHORTCUTS, type ShortcutId } from '@shared/keyboard/shortcuts';
  import { toKeyPress } from '@shared/keyboard/toKeyPress';
  import {
    DEFAULT_KEY_BINDINGS,
    findBoundShortcut,
    type KeyboardBindings,
  } from '@shared/settings/keyboardBindings';
  import { FIXED_KEYS } from './fixedKeys';
  import SettingRow from './SettingRow.svelte';
  import SettingsSection from './SettingsSection.svelte';

  interface Props {
    bindings: KeyboardBindings;
    onChange(bindings: KeyboardBindings): void;
  }

  let { bindings, onChange }: Props = $props();

  const GROUPS = [...new Set(SHORTCUTS.map(({ group }) => group))];
  const MODIFIER_KEYS = ['Control', 'Alt', 'Shift', 'Meta', 'AltGraph'];

  /** The shortcut waiting for its new keys. */
  let recordingId = $state<ShortcutId | null>(null);
  /** Why the last keys pressed weren't taken, under that shortcut. */
  let refusal = $state<{ id: ShortcutId; text: string } | null>(null);

  function record(id: ShortcutId): void {
    recordingId = id;
    refusal = null;
  }

  function stop(): void {
    recordingId = null;
    refusal = null;
  }

  /** Why these keys can't go on the shortcut; null if they can. */
  function refuse(id: ShortcutId, chord: KeyChord, typed: string): string | null {
    const reason = checkKeyChord(id, chord, typed);
    if (reason) return reason;

    const takenId = findBoundShortcut(bindings, chord, id);
    const taken = SHORTCUTS.find((shortcut) => shortcut.id === takenId);

    return taken ? `${formatKeyChord(chord)} is already “${taken.label}”.` : null;
  }

  /** While recording, every key is for the shortcut: Esc cancels and closes nothing. */
  function takeKey(event: KeyboardEvent): void {
    const id = recordingId;
    if (!id) return;

    event.preventDefault();
    event.stopPropagation();
    if (event.key === 'Escape') {
      stop();
      return;
    }
    // The modifiers come first: the chord is complete with the key after them.
    if (event.repeat || MODIFIER_KEYS.includes(event.key)) return;

    const { key, ...chord } = toKeyPress(event);
    const text = refuse(id, chord, key);
    if (text) {
      refusal = { id, text };
      return;
    }
    stop();
    onChange({ ...bindings, [id]: chord });
  }

  function restoreDefaults(): void {
    stop();
    onChange({ ...DEFAULT_KEY_BINDINGS });
  }

  const button =
    'h-7 min-w-28 rounded-md border bg-surface px-2.5 text-xs text-ink hover:border-focus';
</script>

<svelte:window onkeydowncapture={takeKey} onblur={stop} />

{#each GROUPS as group (group)}
  <SettingsSection title={group}>
    {#each SHORTCUTS.filter((shortcut) => shortcut.group === group) as { id, label } (id)}
      <SettingRow
        title={label}
        description={recordingId === id ? 'Press the new keys. Esc cancels.' : ''}
      >
        {#snippet note()}
          {#if refusal?.id === id}
            <p class="mt-1 text-xs text-loss" role="alert">{refusal.text}</p>
          {/if}
        {/snippet}
        <button
          type="button"
          class={[button, recordingId === id ? 'border-focus' : 'border-line-strong']}
          aria-label="Change the key of: {label}"
          data-shortcut={id}
          onclick={() => record(id)}
          onblur={() => {
            if (recordingId === id) stop();
          }}
        >
          {recordingId === id ? 'Press keys…' : formatKeyChord(bindings[id])}
        </button>
      </SettingRow>
    {/each}
  </SettingsSection>
{/each}

<p class="mt-2.5 ml-0.5 text-xs text-ink-muted">
  A key without Ctrl or Alt would swallow typing, so only F keys may stand alone (and the map’s key,
  which is never read in a text field). A game page no longer gets the tile, full size and reload
  keys.
</p>
<button
  type="button"
  class={[button, 'mt-2.5 border-line-strong']}
  onclick={restoreDefaults}
>
  Restore defaults
</button>

<SettingsSection title="Fixed">
  {#each FIXED_KEYS as { keys, description } (keys)}
    <SettingRow title={description} description="">
      <kbd class="rounded border border-line-strong px-1.5 py-0.5 text-xs text-ink-muted">
        {keys}
      </kbd>
    </SettingRow>
  {/each}
</SettingsSection>
