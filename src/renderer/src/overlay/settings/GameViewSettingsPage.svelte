<script lang="ts">
  import {
    FRAME_RATE_LIMITS,
    type FrameRateLimit,
    type GameViewSettings,
    SPELL_EFFECT_OPACITY_MAX,
    SPELL_EFFECT_OPACITY_MIN,
  } from '@shared/settings/AppSettings';
  import ChoiceSetting from './ChoiceSetting.svelte';
  import RangeSetting from './RangeSetting.svelte';
  import SettingsSection from './SettingsSection.svelte';
  import ToggleSetting from './ToggleSetting.svelte';

  interface Props {
    settings: GameViewSettings;
    onChange(change: Partial<GameViewSettings>): void;
  }

  let { settings, onChange }: Props = $props();

  const FRAME_RATE_CHOICES = FRAME_RATE_LIMITS.map((limit: FrameRateLimit) => ({
    value: limit,
    label: limit ? String(limit) : 'Game',
    title: limit ? `${limit} frames per second` : 'As the game sets it: 60 frames per second',
  }));
</script>

<SettingsSection title="Map">
  <ToggleSetting
    title="Floating texts"
    description="Damage, healing and experience numbers, spell words and speech over the map."
    isOn={settings.floatingTexts}
    onToggle={(floatingTexts) => onChange({ floatingTexts })}
  />
  <ToggleSetting
    title="Lighting"
    description="Darkness below ground and in caves, with the light of characters, torches and spells. Off: the map is fully lit everywhere."
    isOn={settings.lighting}
    onToggle={(lighting) => onChange({ lighting })}
  />
  <RangeSetting
    title="Spell effects"
    description="How see-through spell effects and missiles are, so you can follow the fight under them. 0%: hidden. It replaces the game's own option in every game view."
    value={settings.spellEffectOpacity}
    min={SPELL_EFFECT_OPACITY_MIN}
    max={SPELL_EFFECT_OPACITY_MAX}
    step={1}
    unit="%"
    onChange={(spellEffectOpacity) => onChange({ spellEffectOpacity })}
  />
</SettingsSection>

<SettingsSection title="Windows">
  <ToggleSetting
    title="Remember window positions"
    description="Inventory, Party, Blessings, Quick sell, Hunt report, Minimap and other windows open where you last moved them, in every game view, and keep their corner at any size."
    isOn={settings.rememberWindowPositions}
    onToggle={(rememberWindowPositions) => onChange({ rememberWindowPositions })}
  />
  <ToggleSetting
    title="Minimize buttons"
    description="A minimize button, like the Hunt Analyzer's, on Chat, Session loot, Party, Minimap, Twitch and the trackers: the window folds to its header. Double-clicking the header does the same. Minimized, Twitch hides completely and keeps playing (the viewer bonus keeps counting); a square button with its logo, after the city buttons, brings it back."
    isOn={settings.minimizeButtons}
    onToggle={(minimizeButtons) => onChange({ minimizeButtons })}
  />
  <ToggleSetting
    title="Resizable market"
    description="Drag the market's bottom right corner (Store, NPC, Valuables, Auction, RMT) to make it bigger or smaller. Each game view keeps its own size; double-clicking the corner puts the game's size back."
    isOn={settings.resizableMarket}
    onToggle={(resizableMarket) => onChange({ resizableMarket })}
  />
  <ToggleSetting
    title="Friend invite button"
    description="A + button at the end of every online friend's row in the Friends List: one click invites them to your party, as right-click → Invite to party does."
    isOn={settings.friendInviteButton}
    onToggle={(friendInviteButton) => onChange({ friendInviteButton })}
  />
  <ToggleSetting
    title="Hunt report columns"
    description="A ▥ button in the header of the Last hunt report switches it between one column and three."
    isOn={settings.huntReportColumns}
    onToggle={(huntReportColumns) => onChange({ huntReportColumns })}
  />
</SettingsSection>

<SettingsSection title="Performance">
  <ChoiceSetting
    title="Frame rate"
    description="How often each game view draws. Less saves CPU, GPU and memory."
    choices={FRAME_RATE_CHOICES}
    chosen={settings.frameRateLimit}
    onChoose={(frameRateLimit) => onChange({ frameRateLimit })}
  />
  <ToggleSetting
    title="Frame rate counter"
    description="Frames per second in the bottom left corner of every game view and minimal mode screen. A game view counts the frames the game draws; minimal mode, the app window's animation frames."
    isOn={settings.showFrameRate}
    onToggle={(showFrameRate) => onChange({ showFrameRate })}
  />
</SettingsSection>
