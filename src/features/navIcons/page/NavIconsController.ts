import { BaseController } from '@page/BaseController';
import { addStyles } from '@page/dom/addStyles';
import type { PageSettings } from '@page/PageSettings';
import { BRAND_NAV_ICONS } from './brandNavIcons';
import { getNavIconsStyles } from './getNavIconsStyles';
import { SIMPLE_NAV_ICONS } from './simpleNavIcons';

const SIMPLE_CLASS = 'falconer-simple-nav-icons';
/** The same gold as Multiview's buttons. */
const ICON_COLOR = '#e0c080';

/**
 * Simple line icons (and Simple Icons for the brands) in the game's top bar instead of its pictures: CSS only, so whatever the game
 * renders follows. See docs/page-tweaks.md, "Simple icons".
 */
export class NavIconsController extends BaseController {
  readonly name = 'navIcons';

  constructor(private readonly settings: PageSettings) {
    super();
  }

  init(): void {
    addStyles(getNavIconsStyles(SIMPLE_CLASS, SIMPLE_NAV_ICONS, BRAND_NAV_ICONS, ICON_COLOR));
    this.settings.onChange(({ simpleNavIcons }) => {
      document.documentElement.classList.toggle(SIMPLE_CLASS, simpleNavIcons);
    });
  }
}
