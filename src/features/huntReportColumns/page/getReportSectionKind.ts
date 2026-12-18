export type ReportSectionKind = 'damage' | 'kills' | 'loot' | 'supplies';

const SECTION_SELECTOR = '.hunt-report-section';
const ITEM_SELECTOR = '.hunt-report-item';

// English and Portuguese.
const TITLES = {
  damage: /damage|dano/i,
  loot: /loot|saque/i,
  supplies: /suppl|suprimento/i,
};

/**
 * By content first, which works in any language, then by title. In an unknown language the first
 * item section is the loot: the game renders loot before supplies.
 */
export function getReportSectionKind(
  section: Element,
  allSections: Element[],
): ReportSectionKind | null {
  if (!section.matches(SECTION_SELECTOR)) return null;

  const title = section.querySelector('summary span')?.textContent ?? '';

  if (section.querySelector('.hunt-report-bar') || TITLES.damage.test(title)) return 'damage';
  if (section.querySelector('.hunt-report-kill')) return 'kills';
  if (TITLES.loot.test(title)) return 'loot';
  if (TITLES.supplies.test(title)) return 'supplies';
  if (!section.querySelector(ITEM_SELECTOR)) return null;

  const firstItemSection = allSections.find((candidate) => candidate.querySelector(ITEM_SELECTOR));

  return section === firstItemSection ? 'loot' : 'supplies';
}
