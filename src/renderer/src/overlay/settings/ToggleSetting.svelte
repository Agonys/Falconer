<script lang="ts">
  import SettingRow from './SettingRow.svelte';
  import Switch from './Switch.svelte';

  interface Props {
    title: string;
    description: string;
    isOn: boolean;
    onToggle(isOn: boolean): void;
  }

  let { title, description, isOn, onToggle }: Props = $props();
</script>

<SettingRow {title} {description}>
  <Switch {isOn} label={title} {onToggle} />
</SettingRow>
