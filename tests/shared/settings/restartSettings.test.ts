import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { findPendingRestart } from '@shared/settings/restartSettings';
import { describe, expect, it } from 'vitest';

const withLowEnd = (lowEndDeviceMode: boolean) => ({
  ...DEFAULT_APP_SETTINGS,
  general: { ...DEFAULT_APP_SETTINGS.general, lowEndDeviceMode },
});

describe('findPendingRestart', () => {
  it('has nothing while the saved value is the one the app runs with', () => {
    expect(findPendingRestart({ lowEndDeviceMode: true }, withLowEnd(true))).toEqual([]);
  });

  it('names a setting saved with another value than the running one', () => {
    expect(findPendingRestart({ lowEndDeviceMode: true }, withLowEnd(false))).toEqual([
      'lowEndDeviceMode',
    ]);
    expect(findPendingRestart({ lowEndDeviceMode: false }, withLowEnd(true))).toEqual([
      'lowEndDeviceMode',
    ]);
  });
});
