import type { ExitAnswer, OverlayPane, OverlayState, PaneSwap } from '@shared/overlay/OverlayState';
import type { ViewBounds } from '@shared/views/GameViewPlacement';
import { isSlotId } from '@shared/workspace/isSlotId';

const MAX_PANES = 4;

function isBounds(value: unknown): value is ViewBounds {
  if (typeof value !== 'object' || value === null) return false;

  const { x, y, width, height } = value as Record<string, unknown>;

  return [x, y, width, height].every((part) => typeof part === 'number' && Number.isFinite(part));
}

function isPane(value: unknown): value is OverlayPane {
  const { slotId, name, bounds } = Object(value) as Record<string, unknown>;

  return isSlotId(slotId) && typeof name === 'string' && isBounds(bounds);
}

export function isOverlayState(value: unknown): value is OverlayState {
  const { kind, area, panes, isRestart } = Object(value) as Record<string, unknown>;
  if (kind === 'none' || kind === 'settings' || kind === 'changelog') return true;
  if (kind === 'exit') return isRestart === undefined || typeof isRestart === 'boolean';
  if (kind !== 'arrange' || !isBounds(area) || !Array.isArray(panes)) return false;

  return panes.length <= MAX_PANES && panes.every(isPane);
}

export function isPaneSwap(value: unknown): value is PaneSwap {
  const { firstSlotId, secondSlotId } = Object(value) as Record<string, unknown>;

  return isSlotId(firstSlotId) && isSlotId(secondSlotId);
}

export function isExitAnswer(value: unknown): value is ExitAnswer {
  const { shouldClose, dontAskAgain } = Object(value) as Record<string, unknown>;

  return typeof shouldClose === 'boolean' && typeof dontAskAgain === 'boolean';
}
