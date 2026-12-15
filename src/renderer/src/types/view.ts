import type { LucideIcon } from '@lucide/svelte';
import type { CharacterMode } from './character';

/** An item of the rail. */
export interface ViewDefinition {
  id: string;
  label: string;
  icon: LucideIcon;
}

/**
 * The Game group: what a character's pane shows. Each is for one mode: the game page in regular,
 * our own screens in minimal.
 */
export interface GameViewDefinition extends ViewDefinition {
  modes: CharacterMode[];
}
