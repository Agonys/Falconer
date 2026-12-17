import { findMessageTypes, readMessageSections } from '@scripts/readMessageSections.mts';
import { describe, expect, it } from 'vitest';

const CATALOG = [
  '# Game messages',
  '## From the server',
  '### `welcome`',
  'Seen 3×.',
  '### `ping`',
  'server ping',
  '## From the client',
  '### `ping`',
  'client ping',
  '### `authenticate`',
  'ticket',
].join('\n');

describe('readMessageSections', () => {
  it('gives each section of a type, with the group it sits under', () => {
    expect(readMessageSections(CATALOG, 'ping')).toEqual([
      { group: 'From the server', text: '### `ping`\nserver ping' },
      { group: 'From the client', text: '### `ping`\nclient ping' },
    ]);
  });

  it('stops a section at the next heading', () => {
    expect(readMessageSections(CATALOG, 'welcome')[0].text).toBe('### `welcome`\nSeen 3×.');
  });

  it('gives nothing for a type the catalog does not have', () => {
    expect(readMessageSections(CATALOG, 'pong')).toEqual([]);
  });
});

describe('findMessageTypes', () => {
  it('lists each type containing the text once', () => {
    expect(findMessageTypes(CATALOG, 'ing')).toEqual(['ping']);
  });
});
