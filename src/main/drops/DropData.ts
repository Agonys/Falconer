import type { DropCatalogItem } from '@shared/views/DropHistory';

/** How many of each item each character got, ever: `drop-history.json`. */
export type DropCounts = Record<string, Record<number, number>>;

/** What is known of each item that has dropped: `item-catalog.json`. */
export type ItemCatalog = Record<number, DropCatalogItem>;
