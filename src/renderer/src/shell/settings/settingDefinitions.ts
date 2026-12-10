/**
 * Stand-in for the settings features declare in their manifests (docs/features.md): the
 * Settings window is built from this list.
 */

export interface ToggleSettingDefinition {
  key: string;
  kind: 'toggle';
  label: string;
  description: string;
  defaultValue: boolean;
}

export interface ChoiceSettingDefinition {
  key: string;
  kind: 'choice';
  label: string;
  description: string;
  options: string[];
  defaultValue: string;
}

export type SettingDefinition = ToggleSettingDefinition | ChoiceSettingDefinition;

export interface SettingsPage {
  id: string;
  title: string;
  intro: string;
  settings: SettingDefinition[];
}

/** Empty until settings are ported from the current app, one feature at a time. */
export const SETTINGS_PAGES: SettingsPage[] = [];
