import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import type { SessionState } from '@core/session/SessionState';

/** A session fed by hand: `send` is the game sending it a message. `messages` came before the test. */
export function startSession(
  messages: readonly GameMessage[] = [],
  onChange: (state: SessionState) => void = () => undefined,
) {
  let send: (message: GameMessage) => void = () => undefined;
  const session = new GameSession(
    {
      onMessage: (listener) => {
        send = listener;

        return () => undefined;
      },
    },
    onChange,
  );
  for (const message of messages) send(message);

  return { session, send };
}
