import { getReportSectionKind, type ReportSectionKind } from './getReportSectionKind';

export const COLUMN_CLASS = 'falconer-report-column';

const COLUMN_COUNT = 3;
const COLUMNS_SELECTOR = `:scope > .${COLUMN_CLASS}`;
const SECTIONS_SELECTOR = ':scope > .hunt-report-section';
const DEFAULT_COLUMN = 0;

/** The rest (the head, the stats, the kills) stays in the first column. */
const COLUMN_OF_KIND: Partial<Record<ReportSectionKind, number>> = {
  damage: 1,
  supplies: 1,
  loot: 2,
};

/** Moves the report's blocks into three columns, remembering their order. */
export function addColumns(body: HTMLElement): void {
  if (body.querySelector(COLUMNS_SELECTOR)) return;

  const sections = [...body.querySelectorAll(SECTIONS_SELECTOR)];
  const children = [...body.children] as HTMLElement[];
  const columns = Array.from({ length: COLUMN_COUNT }, createColumn);

  children.forEach((child, childIndex) => {
    const kind = getReportSectionKind(child, sections);
    const column = (kind && COLUMN_OF_KIND[kind]) ?? DEFAULT_COLUMN;

    child.dataset.falconerOrder = String(childIndex);
    columns[column]?.append(child);
  });

  body.append(...columns);
}

export function removeColumns(body: HTMLElement): void {
  const columns = [...body.querySelectorAll(COLUMNS_SELECTOR)];

  if (!columns.length) return;

  const children = columns.flatMap((column) => [...column.children] as HTMLElement[]);

  children.sort((first, second) => getOrder(first) - getOrder(second));
  body.append(...children);

  for (const column of columns) column.remove();
}

function createColumn(): HTMLElement {
  const column = document.createElement('div');
  column.className = COLUMN_CLASS;

  return column;
}

function getOrder(child: HTMLElement): number {
  return Number(child.dataset.falconerOrder);
}
