import { messageProblems } from '@core/messages/MessageProblems';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { MessageSource } from '@core/session/GameSession';
import type { DropSink } from '@main/drops/DropSink';
import type { DevToolsClient } from '@main/game/attachDevTools';
import { CharacterReporter } from '@main/game/CharacterReporter';
import { followCharacter } from '@main/game/followCharacter';
import type { WebContents } from 'electron';
import { describe, expect, it, vi } from 'vitest';

const tap = vi.hoisted(() => ({
  options: null as null | { onEntry(source: MessageSource): void; onExit(): void },
}));
vi.mock('@main/game/PageTap', () => ({
  PageTap: class {
    constructor(options: NonNullable<typeof tap.options>) {
      tap.options = options;
    }
  },
}));
vi.mock('@main/logging/Logger', () => ({
  Logger: { info: () => {}, warn: () => {}, debug: () => {}, error: () => {} },
}));
vi.mock('@main/game/MessageRecorder', () => ({ MessageRecorder: { record: () => {} } }));

describe('followCharacter', () => {
  it('keeps the loot choices coming when the character’s follower throws', () => {
    const problems: string[] = [];
    messageProblems.report = ({ type }) => problems.push(type);
    const broken = (): never => {
      throw new Error('broken');
    };
    vi.spyOn(CharacterReporter.prototype, 'followSession').mockReturnValue(broken);
    vi.spyOn(CharacterReporter.prototype, 'leave').mockImplementation(broken);
    const onSetup = vi.fn();
    const drops = {
      startHunt: () => {},
      heard: () => {},
      add: () => {},
    } as unknown as DropSink;
    followCharacter(
      { on: () => {}, once: () => {} } as unknown as WebContents,
      {} as DevToolsClient,
      'page',
      () => {},
      () => {},
      { onSetup, onHunts: () => {} },
      drops,
      () => {},
    );
    let hear: (message: GameMessage) => void = () => {};
    tap.options?.onEntry({
      onMessage: (listener) => {
        hear = listener;

        return () => {};
      },
    });

    expect(() => hear({ type: 'training-update', active: true })).not.toThrow();
    expect(onSetup).toHaveBeenCalledTimes(1);
    // Leaving throws as well.
    expect(() => tap.options?.onExit()).not.toThrow();

    expect(onSetup).toHaveBeenLastCalledWith(null);
    expect(problems).toContain('view character');
  });
});
