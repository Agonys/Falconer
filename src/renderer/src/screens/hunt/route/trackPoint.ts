/** The loop's drawing: a square of rounded corners in a `TRACK_BOX` wide view. */
export const TRACK_BOX = 300;
const HALF_SIDE = 100;
const RADIUS = 44;

const STRAIGHT = 2 * (HALF_SIDE - RADIUS);
const CORNER = (Math.PI / 2) * RADIUS;
const SIDE = STRAIGHT + CORNER;

export interface TrackPoint {
  x: number;
  y: number;
}

/** The point of the top side and its corner, `length` from the middle of that side's straight. */
function onTopSide(length: number): { x: number; y: number; outX: number; outY: number } {
  const edge = STRAIGHT / 2;
  if (length <= edge) return { x: length, y: -HALF_SIDE, outX: 0, outY: -1 };

  if (length <= edge + CORNER) {
    const angle = (length - edge) / RADIUS;
    const outX = Math.sin(angle);
    const outY = -Math.cos(angle);

    return { x: edge + RADIUS * outX, y: -edge + RADIUS * outY, outX, outY };
  }

  return { x: HALF_SIDE, y: -edge + (length - edge - CORNER), outX: 1, outY: 0 };
}

/**
 * The point `at` of the way round (0 to 1, clockwise from the top's middle), `outwards` of the
 * track's middle line.
 */
export function trackPoint(at: number, outwards = 0): TrackPoint {
  const length = (((at % 1) + 1) % 1) * 4 * SIDE;
  const turns = Math.floor((length + SIDE / 2) / SIDE);
  const fromMiddle = length - turns * SIDE;
  const side = onTopSide(Math.abs(fromMiddle));
  const sign = fromMiddle < 0 ? -1 : 1;

  let x = sign * (side.x + side.outX * outwards);
  let y = side.y + side.outY * outwards;
  // Each further side is the top one turned a quarter clockwise.
  for (let turn = 0; turn < turns % 4; turn += 1) [x, y] = [-y, x];

  return { x: TRACK_BOX / 2 + x, y: TRACK_BOX / 2 + y };
}
