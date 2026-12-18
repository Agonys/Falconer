/** The point closest to the pointer, if any is within reach; the later one wins a tie. */
export function findNearestPoint<Point extends { x: number; y: number }>(
  points: Point[],
  x: number,
  y: number,
  reach: number,
): Point | null {
  let nearest: Point | null = null;
  let nearestDistance = reach;

  for (const point of points) {
    const distance = Math.hypot(point.x - x, point.y - y);
    if (distance > nearestDistance) continue;

    nearest = point;
    nearestDistance = distance;
  }

  return nearest;
}
