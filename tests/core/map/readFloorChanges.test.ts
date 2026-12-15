import {
  FLOOR_CHANGE_AUTOMAP_COLOR,
  readAutomapAppearances,
  readFloorChanges,
} from '@core/map/readFloorChanges';
import { describe, expect, it } from 'vitest';

function varint(value: number): number[] {
  const bytes: number[] = [];
  let rest = value;
  while (rest >= 0x80) {
    bytes.push((rest % 0x80) | 0x80);
    rest = Math.floor(rest / 0x80);
  }
  bytes.push(rest);
  return bytes;
}

const number = (field: number, value: number): number[] => [...varint(field * 8), ...varint(value)];
const message = (field: number, body: number[]): number[] => [
  ...varint(field * 8 + 2),
  ...varint(body.length),
  ...body,
];

/** An appearance as the game's file has it: id, a frame group to skip, flags with an automap colour. */
function appearance(id: number, automapColor: number | null): number[] {
  const flags = [
    ...number(13, 1), // unpass
    ...(automapColor === null ? [] : message(30, number(1, automapColor))),
  ];
  return message(1, [...number(1, id), ...message(2, [1, 2, 3]), ...message(3, flags)]);
}

const FILE = new Uint8Array([
  ...appearance(100, FLOOR_CHANGE_AUTOMAP_COLOR),
  ...appearance(101, 86),
  ...appearance(102, null),
  ...appearance(1_385, FLOOR_CHANGE_AUTOMAP_COLOR),
  ...message(2, [8, 1]), // an outfit: not an object
]);

describe('readAutomapAppearances', () => {
  it('finds the objects of one minimap colour', () => {
    expect([...readAutomapAppearances(FILE, FLOOR_CHANGE_AUTOMAP_COLOR)]).toEqual([100, 1_385]);
  });

  it('refuses a file cut short', () => {
    expect(() => readAutomapAppearances(FILE.subarray(0, 9), 210)).toThrow();
  });
});

describe('readFloorChanges', () => {
  it("follows the client's things path to its appearances file", async () => {
    const files: Record<string, string> = {
      '': '<script src="main-AB12.js"></script>',
      'main-AB12.js': 'import("./chunk-CD34.js")',
      'chunk-CD34.js': 'return v(await e.arrayBuffer())}var S="/things/1332";export{S as c};',
      'things/1332/catalog-content.json': JSON.stringify([
        { type: 'sprite', file: 'sprites-1.bmp.lzma' },
        { type: 'appearances', file: 'appearances-abc.dat' },
      ]),
    };
    const fetched: string[] = [];

    const ids = await readFloorChanges(
      async (path) => files[path] ?? '',
      async (path) => {
        fetched.push(path);
        return FILE;
      },
    );

    expect(fetched).toEqual(['things/1332/appearances-abc.dat']);
    expect([...ids]).toEqual([100, 1_385]);
  });
});
