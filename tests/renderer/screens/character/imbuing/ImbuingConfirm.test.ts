import ImbuingConfirm from '@renderer/screens/character/imbuing/ImbuingConfirm.svelte';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';

const SUMMARY = {
  itemId: 100,
  itemName: 'test limb',
  slot: 0,
  imbuementId: 'void-3',
  imbuementName: 'Powerful Void',
  hours: 20,
  isAdding: false,
  price: 250_000,
  costs: [{ itemId: 200, name: 'test part', need: 25, have: 40 }],
  useGoldTokens: false,
  successPercent: 100,
};

/** The window's text in reading order. */
function readWindow(summary: typeof SUMMARY): string {
  const { body } = render(ImbuingConfirm, {
    props: {
      title: 'Imbue test limb?',
      summary,
      confirmLabel: 'Imbue',
      onConfirm: () => {},
      onCancel: () => {},
    },
  });

  return body
    .replace(/<!--.*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('ImbuingConfirm', () => {
  test('shows the item, the imbuement, what is paid and the success chance', () => {
    const text = readWindow(SUMMARY);

    expect(text).toContain('test limb slot 1 ‹ 20h Powerful Void');
    expect(text).toContain(`Gold ${SUMMARY.price.toLocaleString()} Materials 25 test part`);
    expect(text).toContain('Success chance 100%');
    expect(text).not.toContain('A failed attempt');
  });

  test('warns when it may fail, and says hours are added in tokens', () => {
    const summary = { ...SUMMARY, isAdding: true, useGoldTokens: true, successPercent: 50 };
    const text = readWindow(summary);

    expect(text).toContain('+20h');
    expect(text).toContain('Tokens');
    expect(text).toContain('A failed attempt still consumes what you pay.');
  });
});
