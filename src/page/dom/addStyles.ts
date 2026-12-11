const STYLE_ELEMENT_ID = 'falconer-tweaks-style';

let styleElement: HTMLStyleElement | null = null;

/** Appends CSS to the one <style> element all tweaks share. */
export function addStyles(styles: string): void {
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.id = STYLE_ELEMENT_ID;
    document.head.append(styleElement);
  }

  styleElement.textContent += `\n${styles}`;
}
