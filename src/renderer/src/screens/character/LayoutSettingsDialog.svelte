<script lang="ts">
  import { closeOnBackdropClick } from '@renderer/components/closeOnBackdropClick';
  import Switch from '@renderer/overlay/settings/Switch.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { onMount } from 'svelte';
  import LayoutSettingRow from './LayoutSettingRow.svelte';

  interface Props {
    /** Whose layout is on screen. */
    characterName: string;
    /** Of the grid on screen: each column count has a saved layout of its own. */
    columns: number;
    onClose(): void;
  }

  let { characterName, columns, onClose }: Props = $props();

  const isLocked = $derived(workspace.isCharacterLayoutLocked);
  const isSynced = $derived(workspace.isCharacterLayoutSynced);
  const hasSavedLayout = $derived(Boolean(workspace.layoutsOf(characterName)[columns]));
  /** Turning sync on drops the other characters' layouts, so it asks first. */
  let isConfirmingSync = $state(false);

  let dialog: HTMLDivElement | undefined = $state();

  function toggleSync(): void {
    if (isSynced) {
      workspace.unsyncCharacterLayouts();
      return;
    }

    isConfirmingSync = !isConfirmingSync;
  }

  function confirmSync(): void {
    workspace.syncCharacterLayouts(characterName);
    isConfirmingSync = false;
  }

  onMount(() => dialog?.focus());
</script>

<!-- Over the pane alone, like the Character screen's other windows. -->
<div
  role="presentation"
  class="absolute inset-0 z-20 flex items-center justify-center bg-black/60 p-2"
  {@attach closeOnBackdropClick(() => onClose())}
>
  <div
    bind:this={dialog}
    class="flex max-h-full w-80 max-w-full flex-col gap-3 overflow-auto rounded-lg border border-line-strong bg-surface p-3 text-xs outline-none"
    role="dialog"
    aria-label="Layout settings"
    tabindex="-1"
    onkeydown={(event) => {
      if (event.key === 'Escape') onClose();
    }}
  >
    <h4 class="text-sm font-semibold">Layout settings</h4>

    <LayoutSettingRow title="Static layout" description="A ready-made layout. Not available yet.">
      <Switch label="Static layout" isOn={false} isDisabled onToggle={() => {}} />
    </LayoutSettingRow>
    <LayoutSettingRow
      title="Lock"
      description="No window can be dragged or resized, on any character."
    >
      <Switch label="Lock" isOn={isLocked} onToggle={() => workspace.toggleCharacterLayoutLock()} />
    </LayoutSettingRow>
    <LayoutSettingRow
      title="Sync layout"
      description={isSynced
        ? 'All characters share one layout.'
        : 'Each character has its own layout.'}
    >
      <Switch label="Sync layout" isOn={isSynced} onToggle={toggleSync} />
    </LayoutSettingRow>
    {#if isConfirmingSync}
      <div role="alert" class="flex flex-col gap-2 rounded-md border border-line-strong p-2">
        <p>
          Every character gets {characterName}'s layout. The other characters' layouts are lost,
          with no undo.
        </p>
        <div class="flex gap-2">
          <button
            type="button"
            class="min-h-8 flex-1 rounded-md border border-line-strong px-3 hover:border-focus"
            onclick={confirmSync}
          >
            Sync all
          </button>
          <button
            type="button"
            class="min-h-8 flex-1 rounded-md border border-line-strong px-3 hover:border-focus"
            onclick={() => (isConfirmingSync = false)}
          >
            Cancel
          </button>
        </div>
      </div>
    {/if}

    <div class="flex flex-col gap-1">
      <button
        type="button"
        class="min-h-8 rounded-md border border-line-strong px-3 enabled:hover:border-focus disabled:opacity-40"
        disabled={isLocked || !hasSavedLayout}
        onclick={() => workspace.resetCharacterLayout(characterName, columns)}
      >
        Reset layout
      </button>
      <p class="text-ink-muted">
        {isLocked
          ? 'Unlock to reset: the lock keeps your layout.'
          : `Puts the windows back in their default places, at this width of the pane, ${
              isSynced ? 'on every character' : 'on this character only'
            }.`}
      </p>
    </div>

    <button
      type="button"
      class="min-h-8 rounded-md border border-line-strong px-3 hover:border-focus"
      onclick={onClose}
    >
      Close
    </button>
  </div>
</div>
