import type { LucideIcon } from '@lucide/svelte';
import type { Vocation } from './vocations';

export type CharacterMode = 'regular' | 'minimal';

export type ViewGroup = 'insight' | 'game';

export interface ViewDefinition {
  id: string;
  label: string;
  icon: LucideIcon;
  group: ViewGroup;
  modes: CharacterMode[];
}

export interface Character {
  id: string;
  name: string;
  vocation: Vocation;
  level: number;
  isPartyLeader: boolean;
  activity: string;
  place: string;
  mode: CharacterMode;
  viewId: string;
  healthPercent: number;
  manaPercent: number;
  experiencePercent: number;
  experiencePerHour: number;
  profitPerHour: number;
  wastePerHour: number;
  sessionMinutes: number;
}

/**
 * One of the four accounts, each with its own storage partition (`persist:slotN`) that never
 * changes, as in Multiview. A slot with no character in game waits for the player to ask for
 * the site's page, so nothing loads until it's needed. Switching accounts is done on the site's
 * own page (log out there), never by Falconer.
 */
export interface Slot {
  id: string;
  character: Character | null;
  /** The partition has the site's login cookie (`tw_session`): only whether it exists. */
  isLoggedIn: boolean;
  /** The last character played on this account, shown while it's logged in. */
  rememberedName: string | null;
  /** The site's page is loaded in this slot. */
  isSitePageOpen: boolean;
}

export type LayoutId = 'single' | 'columns' | 'grid';

export interface LayoutDefinition {
  id: LayoutId;
  label: string;
  paneCount: number;
}
