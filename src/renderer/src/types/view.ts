import type { LucideIcon } from '@lucide/svelte';
import type { CharacterMode } from './character';

export type ViewGroup = 'insight' | 'game';

export interface ViewDefinition {
  id: string;
  label: string;
  icon: LucideIcon;
  group: ViewGroup;
  modes: CharacterMode[];
}
