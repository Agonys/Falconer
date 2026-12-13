import type { BrandNavIcon } from './brandNavIcons';
import type { SimpleNavIcon } from './simpleNavIcons';

/** Simple Icons fill the whole 24×24 box; Lucide's lines leave a margin: this evens them out. */
const BRAND_ICON_SIZE = '21px';

function toDataUrl(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function lineIconUrl({ shapes }: SimpleNavIcon, color: string): string {
  return toDataUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`,
  );
}

function brandIconUrl({ path }: BrandNavIcon, color: string): string {
  return toDataUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}"><path d="${path}"/></svg>`,
  );
}

/**
 * While `simpleClass` is on `<html>`: each line icon replaces its button's `<img>`; each brand
 * icon is drawn behind the button's glyph box with the game's picture or `<svg>` hidden, since
 * Twitch's is an inline `<svg>` that `content` can't replace.
 */
export function getNavIconsStyles(
  simpleClass: string,
  icons: SimpleNavIcon[],
  brandIcons: BrandNavIcon[],
  color: string,
): string {
  const lineRules = icons.map(
    (icon) =>
      `html.${simpleClass} #${icon.buttonId} img.nav-glyph-art { content: url("${lineIconUrl(icon, color)}"); }`,
  );
  const brandRules = brandIcons.map(
    (icon) => `
      html.${simpleClass} #${icon.buttonId} .nav-glyph {
        background: url("${brandIconUrl(icon, color)}") center / ${BRAND_ICON_SIZE} no-repeat;
      }
      html.${simpleClass} #${icon.buttonId} .nav-glyph > * { visibility: hidden; }`,
  );

  return [...lineRules, ...brandRules].join('\n');
}
