<script lang="ts">
  import Switch from '@renderer/overlay/settings/Switch.svelte';
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';

  interface Props {
    slotId: string;
    name: string;
  }

  let { slotId, name }: Props = $props();

  const BUTTON_CLASSES = 'rounded-md border border-line-strong px-2 py-0.5 text-xs';

  /** null until the game told of it, which takes the player's click. */
  const account = $derived(characterSheets.get(slotId)?.twitch ?? null);
</script>

{#if !account}
  <button
    type="button"
    class="{BUTTON_CLASSES} hover:border-focus"
    title="Asks the game whether a Twitch account is linked"
    onclick={() => ownConnections.openTwitch(slotId)}
  >
    Twitch: show broadcast setting
  </button>
{:else if account.isLinked}
  <div class="flex min-w-0 grow items-center justify-between gap-3">
    <p class="min-w-0 text-xs text-ink-muted">Twitch: Agree to broadcast gameplay</p>
    <Switch
      isOn={account.isBroadcasting}
      label="{name}: agree to broadcast gameplay"
      onToggle={(isOn) => ownConnections.setTwitchBroadcast(slotId, isOn)}
    />
  </div>
{:else}
  <button type="button" class="{BUTTON_CLASSES} opacity-50" disabled title="Not available yet">
    Link Twitch account
  </button>
{/if}
