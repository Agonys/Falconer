import { Logger } from '@renderer/utils/Logger';
import { DEFAULT_KEY_BINDINGS, type KeyboardBindings } from '@shared/settings/keyboardBindings';

/** Settings → Keyboard, as main has it: the window reads its own keys by it. */
class KeyBindings {
  current = $state.raw<KeyboardBindings>(DEFAULT_KEY_BINDINGS);

  follow(): () => void {
    const unsubscribe = window.falconer.subscribe('shell:key-bindings-changed', (bindings) => {
      this.current = bindings;
    });
    window.falconer
      .invoke('shell:key-bindings', null)
      .then((bindings) => {
        this.current = bindings;
      })
      .catch((error: unknown) => Logger.error('key bindings not read', error));

    return unsubscribe;
  }
}

export const keyBindings = new KeyBindings();
