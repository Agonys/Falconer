import BookOpen from '@lucide/svelte/icons/book-open';
import ChartColumn from '@lucide/svelte/icons/chart-column';
import Clock from '@lucide/svelte/icons/clock';
import Crosshair from '@lucide/svelte/icons/crosshair';
import Gamepad2 from '@lucide/svelte/icons/gamepad-2';
import Gem from '@lucide/svelte/icons/gem';
import ListChecks from '@lucide/svelte/icons/list-checks';
import MapIcon from '@lucide/svelte/icons/map';
import Scale from '@lucide/svelte/icons/scale';
import Shield from '@lucide/svelte/icons/shield';
import Skull from '@lucide/svelte/icons/skull';
import Swords from '@lucide/svelte/icons/swords';
import UserRound from '@lucide/svelte/icons/user-round';
import Users from '@lucide/svelte/icons/users';
import type { CharacterMode } from '@renderer/types/character';
import type { GameViewDefinition, ViewDefinition } from '@renderer/types/view';

export const GAME_PAGE_VIEW_ID = 'game';

const FIRST_MINIMAL_SCREEN_ID = 'character';

/**
 * The Insight group: pages of their own, about every character at once, the same in both modes.
 * One opens in place of the panes (`InsightPage`); a tile, F1–F4 or a Game item goes back.
 */
export const INSIGHT_VIEWS: ViewDefinition[] = [
  { id: 'session', label: 'Overview', icon: Clock },
  { id: 'drops', label: 'Drops', icon: Gem },
  { id: 'analysis', label: 'Analysis', icon: ChartColumn },
  { id: 'loot-presets', label: 'Loot presets', icon: ListChecks },
];

/** Stand-in for the feature manifests of docs/features.md: the rail's Game group, per character. */
export const GAME_VIEWS: GameViewDefinition[] = [
  { id: GAME_PAGE_VIEW_ID, label: 'Game', icon: Gamepad2, modes: ['regular'] },
  { id: 'character', label: 'Character', icon: UserRound, modes: ['minimal'] },
  { id: 'hunt', label: 'Adventures', icon: Swords, modes: ['minimal'] },
  { id: 'map', label: 'Map', icon: MapIcon, modes: ['minimal'] },
  { id: 'prey', label: 'Prey', icon: Crosshair, modes: ['minimal'] },
  { id: 'guild', label: 'Guild', icon: Shield, modes: ['minimal'] },
  { id: 'bestiary', label: 'Bestiary', icon: Skull, modes: ['minimal'] },
  { id: 'cyclopedia', label: 'Cyclopedia', icon: BookOpen, modes: ['minimal'] },
  { id: 'market', label: 'Market', icon: Scale, modes: ['minimal'] },
  { id: 'social', label: 'Social', icon: Users, modes: ['minimal'] },
];

export function isViewAvailable(view: GameViewDefinition, mode: CharacterMode): boolean {
  return view.modes.includes(mode);
}

export function getGameView(viewId: string): GameViewDefinition {
  const view = GAME_VIEWS.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Unknown game view ${viewId}`);

  return view;
}

export function getInsightView(viewId: string): ViewDefinition {
  const view = INSIGHT_VIEWS.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Unknown Insight view ${viewId}`);

  return view;
}

/** The view a character lands on after switching modes: the same one if the mode has it. */
export function getViewAfterModeSwitch(viewId: string, mode: CharacterMode): string {
  if (getGameView(viewId).modes.includes(mode)) return viewId;

  return mode === 'regular' ? GAME_PAGE_VIEW_ID : FIRST_MINIMAL_SCREEN_ID;
}
