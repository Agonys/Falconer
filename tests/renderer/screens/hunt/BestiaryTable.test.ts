import BestiaryTable from '@renderer/screens/hunt/route/BestiaryTable.svelte';
import { createBestiaryRow } from '@tests/renderer/screens/hunt/support/createBestiaryRow';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';

describe('BestiaryTable', () => {
  test('draws only the first 20 rows at first', () => {
    const { body } = render(BestiaryTable, {
      props: {
        rows: Array.from({ length: 30 }, (_, number) =>
          createBestiaryRow(`Hunt ${number}`, `Monster ${number}`),
        ),
        canEdit: true,
        isRouteFull: false,
        routeIds: new Set<string>(),
        huntingId: null,
        onAdd: () => {},
      },
    });

    expect(body.match(/<li/g)).toHaveLength(20);
  });
});
