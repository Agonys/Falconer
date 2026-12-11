import type { SimpleNavIcon } from './simpleNavIcons';

function toDataUrl({ shapes }: SimpleNavIcon, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** One rule per button: its picture's `<img>` shows our icon while `simpleClass` is on `<html>`. */
export function getNavIconsStyles(
  simpleClass: string,
  icons: SimpleNavIcon[],
  color: string,
): string {
  return icons
    .map(
      (icon) =>
        `html.${simpleClass} #${icon.buttonId} img.nav-glyph-art { content: url("${toDataUrl(icon, color)}"); }`,
    )
    .join('\n');
}
