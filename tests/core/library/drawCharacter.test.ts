import type { Appearance, SpriteInfo } from '@core/library/appearances';
import { drawCharacter, type Sprite } from '@core/library/drawCharacter';
import { describe, expect, it } from 'vitest';

/** An outfit whose sprite ids say which they are: `base + index`. */
function appearance(base: number, patternHeight: number, patternDepth: number): Appearance {
  const group = (fixedGroup: number, phaseCount: number) => {
    const count = phaseCount * patternDepth * patternHeight * 4;
    const sprite: SpriteInfo = {
      patternWidth: 4,
      patternHeight,
      patternDepth,
      layers: 1,
      spriteIds: Array.from({ length: count }, (_, i) => base + fixedGroup * 500 + i),
      phases: Array.from({ length: phaseCount }, () => ({ durationMin: 100, durationMax: 100 })),
    };

    return { fixedGroup, sprite };
  };

  return {
    id: base,
    name: null,
    description: null,
    frameGroups: [group(0, 1), group(1, 2)],
    shift: { x: 0, y: 0 },
  };
}

async function draw(look: { addons: number; isMounted: boolean; isWalking: boolean }) {
  const asked: number[] = [];
  const loadSprite = async (id: number): Promise<Sprite> => {
    asked.push(id);

    return { pixels: new Uint8Array(4 * 4 * 4).fill(255), width: 4, height: 4 };
  };
  const picture = await drawCharacter(
    appearance(1000, 3, 2),
    appearance(5000, 1, 1),
    { ...look, mountId: 5000 },
    loadSprite,
  );

  return { picture, asked };
}

describe('drawCharacter', () => {
  it('stands still in one frame and walks in the moving group’s', async () => {
    const still = await draw({ addons: 0, isMounted: false, isWalking: false });
    const walking = await draw({ addons: 0, isMounted: false, isWalking: true });

    expect(still.picture?.frames).toHaveLength(1);
    expect(walking.picture?.frames).toHaveLength(2);
    expect(walking.picture?.width).toBe(still.picture?.width);
    expect(walking.picture?.height).toBe(still.picture?.height);
  });

  it('cuts the picture on foot without the mount’s room', async () => {
    // The rider fills 2 of 4 pixels across; the mount all 4.
    const sprite = (across: number) => {
      const pixels = new Uint8Array(4 * 4 * 4);
      for (let y = 0; y < 4; y++) pixels.fill(255, y * 16, y * 16 + across * 4);
      return { pixels, width: 4, height: 4 };
    };
    const loadSprite = async (id: number) => sprite(id >= 5000 ? 4 : 2);
    const widthOf = async (isMounted: boolean) => {
      const look = { addons: 0, mountId: 5000, isMounted, isWalking: false };
      const rider = appearance(1000, 1, 2);
      const picture = await drawCharacter(rider, appearance(5000, 1, 1), look, loadSprite);
      return picture?.width;
    };

    expect([await widthOf(false), await widthOf(true)]).toEqual([2, 4]);
  });

  it('draws the worn addons, the riding pose and the mount, all facing south', async () => {
    const { asked } = await draw({ addons: 2, isMounted: true, isWalking: false });

    // Standing group, x 2, z 1 (riding): body (y 0) and the second addon (y 2).
    expect(asked).toContain(1000 + 12 + 2);
    expect(asked).toContain(1000 + 20 + 2);
    expect(asked).not.toContain(1000 + 16 + 2);
    // Mounted: nothing of the pose on foot is drawn.
    expect(asked).not.toContain(1000 + 2);
    expect(asked).toContain(5000 + 2);
  });
});
