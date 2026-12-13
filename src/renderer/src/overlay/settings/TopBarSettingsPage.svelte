<script lang="ts">
  import { TOP_BAR_ITEMS, type TopBarSettings } from '@shared/settings/topBarItems';
  import SettingsSection from './SettingsSection.svelte';
  import ToggleSetting from './ToggleSetting.svelte';

  interface Props {
    settings: TopBarSettings;
    simpleNavIcons: boolean;
    onChange(change: Partial<TopBarSettings>): void;
    onSimpleNavIconsChange(simpleNavIcons: boolean): void;
  }

  let { settings, simpleNavIcons, onChange, onSimpleNavIconsChange }: Props = $props();
</script>

<SettingsSection title="Look">
  <ToggleSetting
    title="Simple icons"
    description="Plain line icons instead of the pictures on Character, Hunt, Prey, Party, Friends, Guild, Wiki, Ranking, Invite and Options, and Twitch and Discord logos in the same gold."
    isOn={simpleNavIcons}
    onToggle={onSimpleNavIconsChange}
  />
</SettingsSection>

<SettingsSection title="Shown in every game view">
  {#each TOP_BAR_ITEMS as item (item.id)}
    <ToggleSetting
      title={item.label}
      description={item.description}
      isOn={settings[item.id]}
      onToggle={(isShown) => onChange({ [item.id]: isShown })}
    />
  {/each}
</SettingsSection>
