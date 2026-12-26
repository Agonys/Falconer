import Backpack from '@lucide/svelte/icons/backpack';
import Crosshair from '@lucide/svelte/icons/crosshair';
import Flag from '@lucide/svelte/icons/flag';
import Gem from '@lucide/svelte/icons/gem';
import Skull from '@lucide/svelte/icons/skull';
import UserRound from '@lucide/svelte/icons/user-round';
import type { Character } from '@renderer/types/character';
import type { Component } from 'svelte';
import BestiaryWindow from './BestiaryWindow.svelte';
import EquipmentDirectionToggle from './EquipmentDirectionToggle.svelte';
import EquipmentWindow from './EquipmentWindow.svelte';
import ExpeditionsWindow from './ExpeditionsWindow.svelte';
import ImbuementsWindow from './ImbuementsWindow.svelte';
import OverviewWindow from './OverviewWindow.svelte';
import PreyWindow from './PreyWindow.svelte';
import TwitchButton from './TwitchButton.svelte';

export interface CharacterWindowDefinition {
  /** Which of the screen's columns it stacks in, from the left. */
  column: number;
  /** Narrower, and its text wraps or its cells overflow. */
  minWidthPx: number;
  /** Its height in the static layout; absent: its content, which never changes height there. */
  staticHeightPx?: number;
  id: string;
  label: string;
  icon: Component<{ size?: number; 'aria-hidden'?: 'true' }>;
  body: Component<{ character: Character }>;
  /** Only for a character in a guild. */
  needsGuild?: boolean;
  /** Buttons in its title bar. */
  actions?: Component;
  /** Buttons in its title bar that are about the shown character. */
  characterActions?: Component<{ character: Character }>;
}

/** The Character screen's windows, in the order of their buttons; columns are the default layout's. */
export const CHARACTER_WINDOWS: CharacterWindowDefinition[] = [
  {
    column: 0,
    id: 'overview',
    minWidthPx: 300,
    label: 'Character overview',
    icon: UserRound,
    body: OverviewWindow,
    characterActions: TwitchButton,
  },
  {
    column: 0,
    id: 'prey',
    minWidthPx: 220,
    staticHeightPx: 252,
    label: 'Prey',
    icon: Crosshair,
    body: PreyWindow,
  },
  {
    column: 1,
    id: 'equipment',
    staticHeightPx: 560,
    minWidthPx: 340,
    label: 'Equipment',
    icon: Backpack,
    body: EquipmentWindow,
    actions: EquipmentDirectionToggle,
  },
  {
    column: 2,
    id: 'expeditions',
    staticHeightPx: 320,
    minWidthPx: 220,
    label: 'Expeditions',
    icon: Flag,
    body: ExpeditionsWindow,
    needsGuild: true,
  },
  {
    column: 2,
    id: 'imbuements',
    staticHeightPx: 320,
    minWidthPx: 220,
    label: 'Imbuements',
    icon: Gem,
    body: ImbuementsWindow,
  },
  {
    column: 2,
    id: 'bestiary',
    staticHeightPx: 560,
    minWidthPx: 220,
    label: 'Bestiary',
    icon: Skull,
    body: BestiaryWindow,
  },
];
