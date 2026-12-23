const BONE_COLOR = '#ffffff';
const HOLE_COLOR = '#1a0b09';

/** A skull filling a square of `size`, centred on (middleX, middleY), in our own shapes. */
export function drawSkull(
  context: CanvasRenderingContext2D,
  middleX: number,
  middleY: number,
  size: number,
): void {
  const circle = (x: number, y: number, radius: number): void => {
    context.beginPath();
    context.arc(middleX + x * size, middleY + y * size, radius * size, 0, Math.PI * 2);
    context.fill();
  };
  const rect = (x: number, y: number, width: number, height: number): void => {
    context.fillRect(middleX + x * size, middleY + y * size, width * size, height * size);
  };

  // The cranium, then the jaw under it.
  context.fillStyle = BONE_COLOR;
  circle(0, -0.1, 0.4);
  rect(-0.23, 0.15, 0.46, 0.33);

  // The eyes, the nose and the gaps between the teeth.
  context.fillStyle = HOLE_COLOR;
  circle(-0.17, -0.06, 0.12);
  circle(0.17, -0.06, 0.12);
  rect(-0.05, 0.11, 0.1, 0.1);
  rect(-0.11, 0.32, 0.05, 0.16);
  rect(0.06, 0.32, 0.05, 0.16);
}
