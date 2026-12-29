import { filterBestiaryRows } from '@renderer/screens/hunt/route/filterBestiaryRows';
import type { BestiaryHuntRow } from '@renderer/screens/hunt/route/listBestiaryRows';
import { sortBestiaryRows } from '@renderer/screens/hunt/route/sortBestiaryRows';
import { createBestiaryRow } from '@tests/renderer/screens/hunt/support/createBestiaryRow';
import { describe, expect, it } from 'vitest';

const ROWS = [
  createBestiaryRow('Forge', 'Juggernaut'),
  createBestiaryRow('Forge', 'Vexclaw'),
  createBestiaryRow('Vault', 'Hellhound'),
  createBestiaryRow('Vault', 'Vexclaw'),
  createBestiaryRow('Cave', 'Rat'),
];

const names = (rows: BestiaryHuntRow[]) =>
  rows.map(({ hunt, monster }) => `${hunt.name} ${monster.name}`);

describe('filterBestiaryRows', () => {
  it('keeps only the matching monster, once per hunt it is in, whatever the case', () => {
    expect(names(filterBestiaryRows(ROWS, ' vexCLAW '))).toEqual([
      'Forge Vexclaw',
      'Vault Vexclaw',
    ]);
  });

  it('keeps every monster of a hunt whose name matches', () => {
    expect(names(filterBestiaryRows(ROWS, 'vault'))).toEqual(['Vault Hellhound', 'Vault Vexclaw']);
  });

  it('keeps all rows for an empty query', () => {
    expect(filterBestiaryRows(ROWS, '  ')).toEqual(ROWS);
  });

  it('keeps none when nothing matches', () => {
    expect(filterBestiaryRows(ROWS, 'dragon')).toEqual([]);
  });

  it('leaves the rows of the selected route on top of the sorted ones', () => {
    const sorted = sortBestiaryRows(
      filterBestiaryRows(ROWS, 'vexclaw'),
      { sortBy: 'name', direction: 'ascending', isRouteOnTop: true },
      new Set(['Vault']),
    );

    expect(names(sorted)).toEqual(['Vault Vexclaw', 'Forge Vexclaw']);
  });
});
