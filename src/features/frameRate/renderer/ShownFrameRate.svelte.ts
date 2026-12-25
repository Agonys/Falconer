import { Logger } from '@renderer/utils/Logger';

/** Whether Settings → Frame rate counter is on, as main has it. */
class ShownFrameRate {
  isOn = $state(false);

  follow(): () => void {
    const unsubscribe = window.falconer.subscribe('shell:show-frame-rate-changed', (isOn) => {
      this.isOn = isOn;
    });
    window.falconer
      .invoke('shell:show-frame-rate', null)
      .then((isOn) => {
        this.isOn = isOn;
      })
      .catch((error: unknown) => Logger.error('frame rate counter setting not read', error));

    return unsubscribe;
  }
}

export const shownFrameRate = new ShownFrameRate();
