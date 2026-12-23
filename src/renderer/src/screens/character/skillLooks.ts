import Axe from '@lucide/svelte/icons/axe';
import BowArrow from '@lucide/svelte/icons/bow-arrow';
import Hammer from '@lucide/svelte/icons/hammer';
import HandFist from '@lucide/svelte/icons/hand-fist';
import Shield from '@lucide/svelte/icons/shield';
import Sword from '@lucide/svelte/icons/sword';
import WandSparkles from '@lucide/svelte/icons/wand-sparkles';

/** Each skill of the game's portrait card, by its id, in the card's order. */
export const SKILL_LOOKS = {
  fist: { label: 'Fist Fighting', shortLabel: 'Fist', icon: HandFist },
  club: { label: 'Club Fighting', shortLabel: 'Club', icon: Hammer },
  sword: { label: 'Sword Fighting', shortLabel: 'Sword', icon: Sword },
  axe: { label: 'Axe Fighting', shortLabel: 'Axe', icon: Axe },
  distance: { label: 'Distance Fighting', shortLabel: 'Distance', icon: BowArrow },
  shielding: { label: 'Shielding', shortLabel: 'Shielding', icon: Shield },
  magic: { label: 'Magic Level', shortLabel: 'Magic', icon: WandSparkles },
};
