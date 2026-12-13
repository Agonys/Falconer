/** The game's phone layout, which has its own way to fold windows. */
const LARGE_SCREEN_QUERY = '(min-width: 481px) and (min-height: 481px)';

export interface MinimizeClasses {
  minimizedClass: string;
  buttonClass: string;
  /** On a minimized window whose dock button is in place. */
  dockedClass: string;
  dockButtonClass: string;
}

/** A minimized window keeps only its header; the buttons show on a desktop layout only. */
export function getMinimizeStyles({
  minimizedClass,
  buttonClass,
  dockedClass,
  dockButtonClass,
}: MinimizeClasses): string {
  return `
    .${buttonClass}, .${dockButtonClass} { display: none; }
    @media ${LARGE_SCREEN_QUERY} {
      .${buttonClass} { display: inline-flex; }
      section.${minimizedClass} > :not(header) { display: none !important; }
      /*
       * Twitch's player is clipped, not removed: it keeps its size, so it can keep playing. Docked
       * (its square button in the city actions), the whole window is clipped away, clicks pass.
       */
      section.twitch-window.${minimizedClass} > .twitch-body {
        display: block !important;
        height: 0 !important;
        min-height: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        overflow: hidden !important;
      }
      section.twitch-window.${minimizedClass}.${dockedClass} {
        clip-path: inset(50%) !important;
        pointer-events: none !important;
      }
      .${dockButtonClass} {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        aspect-ratio: 1 / 1;
        width: auto;
        min-width: 0;
        padding: 0;
      }
      .${dockButtonClass} svg { width: 55%; height: 55%; fill: currentColor; }
      section.${minimizedClass} {
        height: auto !important;
        min-height: 0 !important;
        resize: none !important;
      }
    }
  `;
}
