import informationBlockUrl from '@renderer/assets/sounds/information-block.ogg';
import { Logger } from '@renderer/utils/Logger';
import type { BuiltInSoundId } from '@shared/settings/notificationSettings';
import type { PlaySoundRequest } from '@shared/sounds/PlaySoundRequest';

const BUILT_IN_URLS: Record<BuiltInSoundId, string> = {
  'information-block': informationBlockUrl,
};

/**
 * Plays a sound at its volume (0–1): the window for notifications, Settings for a preview. A
 * custom sound's bytes play from a blob URL, dropped once it ends.
 */
export function playSound(request: PlaySoundRequest): void {
  const url =
    request.kind === 'built-in'
      ? BUILT_IN_URLS[request.id]
      : URL.createObjectURL(new Blob([request.bytes as Uint8Array<ArrayBuffer>]));
  const audio = new Audio(url);
  audio.volume = Math.min(1, Math.max(0, request.volume));
  if (request.kind === 'bytes') {
    const drop = (): void => URL.revokeObjectURL(url);
    audio.addEventListener('ended', drop, { once: true });
    audio.addEventListener('error', drop, { once: true });
  }

  audio.play().catch((error: unknown) => Logger.error('sound could not play', error));
}
