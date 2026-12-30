<script lang="ts">
  import { Logger } from '@renderer/utils/Logger';
  import type { OverlayState } from '@shared/overlay/OverlayState';
  import { onMount } from 'svelte';
  import ArrangeCovers from './ArrangeCovers.svelte';
  import ChangelogDialog from './ChangelogDialog.svelte';
  import ExitDialog from './ExitDialog.svelte';
  import SettingsDialog from './SettingsDialog.svelte';

  let overlayState = $state<OverlayState>({ kind: 'none' });

  onMount(() => {
    let hasChanged = false;
    const stopListening = window.falconer.subscribe('overlay:state-changed', (state) => {
      hasChanged = true;
      overlayState = state;
    });

    window.falconer
      .invoke('overlay:state', null)
      .then((state) => {
        // A change that came in meanwhile is newer.
        if (!hasChanged) overlayState = state;
      })
      .catch((error: unknown) => Logger.error('overlay: state could not be loaded', error));

    return stopListening;
  });

  /** "What's new" is seen: main hides the overlay and tells the window. */
  function closeChangelog(): void {
    window.falconer
      .invoke('overlay:close-changelog', null)
      .catch((error: unknown) => Logger.error('the changelog could not be closed', error));
  }
</script>

{#if overlayState.kind === 'settings'}
  <SettingsDialog />
{:else if overlayState.kind === 'changelog'}
  <ChangelogDialog shows="unseen" onClose={closeChangelog} />
{:else if overlayState.kind === 'exit'}
  <ExitDialog isRestart={overlayState.isRestart ?? false} />
{:else if overlayState.kind === 'arrange'}
  <ArrangeCovers panes={overlayState.panes} />
{/if}
