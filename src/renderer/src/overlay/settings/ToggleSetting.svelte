<script lang="ts">
  import RestartRequired from './RestartRequired.svelte';
  import SettingRow from './SettingRow.svelte';
  import Switch from './Switch.svelte';

  interface Props {
    title: string;
    description: string;
    isOn: boolean;
    onToggle(isOn: boolean): void;
    /** Only for settings read at start: "Restart required" while the app runs with the other value. */
    restart?: { isPending: boolean; onRestart(): void };
  }

  let { title, description, isOn, onToggle, restart }: Props = $props();
</script>

<SettingRow {title} {description}>
  <Switch {isOn} label={title} {onToggle} />
  {#snippet note()}
    {#if restart?.isPending}
      <RestartRequired onRestart={restart.onRestart} />
    {/if}
  {/snippet}
</SettingRow>
