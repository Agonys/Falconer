/** The game's phone layout, which has its own way to fold windows. */
const LARGE_SCREEN_QUERY = '(min-width: 481px) and (min-height: 481px)';

/** A minimized window keeps only its header; the button shows on a desktop layout only. */
export function getMinimizeStyles(minimizedClass: string, buttonClass: string): string {
  return `
    .${buttonClass} { display: none; }
    @media ${LARGE_SCREEN_QUERY} {
      .${buttonClass} { display: inline-flex; }
      section.${minimizedClass} > :not(header) { display: none !important; }
      section.${minimizedClass} {
        height: auto !important;
        min-height: 0 !important;
        resize: none !important;
      }
    }
  `;
}
