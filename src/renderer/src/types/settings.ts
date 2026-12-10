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
