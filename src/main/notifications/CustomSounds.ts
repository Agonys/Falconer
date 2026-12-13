import { copyFile, mkdir, readdir, readFile, stat, unlink } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { Logger } from '@main/logging/Logger';
import type { AppSettings } from '@shared/settings/AppSettings';
import {
  isCustomSoundFile,
  MAX_SOUND_BYTES,
  type NotificationEventId,
  SOUND_EXTENSIONS,
  type SoundChoice,
} from '@shared/settings/notificationSettings';
import { type BrowserWindow, dialog } from 'electron';

const FOLDER_NAME = 'sounds';

/**
 * The player's own notification sounds: copied into the data folder's `sounds/` under names the
 * app gives (`died-1765601234567.ogg`), so settings.json only names files the app made.
 */
export class CustomSounds {
  readonly folder: string;

  constructor(dataFolder: string) {
    this.folder = join(dataFolder, FOLDER_NAME);
  }

  /** The system's file dialog; the file chosen is copied in. null: cancelled or refused. */
  async choose(
    window: BrowserWindow,
    eventId: NotificationEventId,
  ): Promise<Extract<SoundChoice, { kind: 'custom' }> | null> {
    const { canceled, filePaths } = await dialog.showOpenDialog(window, {
      title: 'Choose a sound',
      properties: ['openFile'],
      filters: [{ name: 'Sounds', extensions: [...SOUND_EXTENSIONS] }],
    });
    const [source] = filePaths;
    if (canceled || !source) return null;

    const extension = extname(source).slice(1).toLowerCase();
    if (!SOUND_EXTENSIONS.some((allowed) => allowed === extension)) {
      Logger.warn('custom sound refused: not a sound file', source);
      return null;
    }
    const { size } = await stat(source);
    if (size > MAX_SOUND_BYTES) {
      Logger.warn(`custom sound refused: ${size} bytes, at most ${MAX_SOUND_BYTES}`, source);
      return null;
    }

    const file = `${eventId}-${Date.now()}.${extension}`;
    await mkdir(this.folder, { recursive: true });
    await copyFile(source, join(this.folder, file));
    Logger.info('custom sound copied', { eventId, file, from: source });

    return { kind: 'custom', file, name: basename(source) };
  }

  /** A copied sound's bytes, to play; null when the name isn't one the app gives or it's gone. */
  async read(file: string): Promise<Uint8Array | null> {
    if (!isCustomSoundFile(file)) return null;

    try {
      return new Uint8Array(await readFile(join(this.folder, file)));
    } catch (error) {
      Logger.warn(`custom sound ${file} could not be read`, error);
      return null;
    }
  }

  /** Removes the copies no event uses any more (replaced, or back to the app's sound). */
  async prune(settings: AppSettings): Promise<void> {
    const used = new Set(
      Object.values(settings.notifications.events)
        .map(({ sound }) => (sound.kind === 'custom' ? sound.file : null))
        .filter((file) => file !== null),
    );

    let files: string[];
    try {
      files = await readdir(this.folder);
    } catch {
      return;
    }

    for (const file of files) {
      if (!isCustomSoundFile(file) || used.has(file)) continue;

      await unlink(join(this.folder, file)).catch((error: unknown) =>
        Logger.warn(`unused custom sound ${file} could not be removed`, error),
      );
      Logger.info(`unused custom sound ${file} removed`);
    }
  }
}
