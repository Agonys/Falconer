<script lang="ts">
  import {
    FRAME_RATE_LIMITS,
    type FrameRateLimit,
    type GameViewSettings,
    SPELL_EFFECT_OPACITIES,
    type SpellEffectOpacity,
  } from '@shared/settings/AppSettings';
  import ChoiceSetting from './ChoiceSetting.svelte';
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

  const SPELL_EFFECT_CHOICES = SPELL_EFFECT_OPACITIES.map((opacity: SpellEffectOpacity) => ({
    value: opacity,
    label: opacity ? `${opacity}%` : 'Game',
    title: opacity
      ? `Spell effects at ${opacity}% opacity in every game view`
      : 'As each game view sets it in the game’s Options',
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
  <ChoiceSetting
    title="Spell effects"
    description="How see-through spell effects and missiles are, so you can follow the fight under them. Game: as each game view's own Options set it."
    choices={SPELL_EFFECT_CHOICES}
    chosen={settings.spellEffectOpacity}
    onChoose={(spellEffectOpacity) => onChange({ spellEffectOpacity })}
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
    description="Frames per second in the bottom left corner of every game view."
    isOn={settings.showFrameRate}
    onToggle={(showFrameRate) => onChange({ showFrameRate })}
  />
</SettingsSection>
