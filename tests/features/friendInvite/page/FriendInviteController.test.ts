import { FriendInviteController } from '@features/friendInvite/page';
import type { DomObserver } from '@page/dom/DomObserver';
import type { GameStateHook } from '@page/game/GameStateHook';
import type { PageSettings } from '@page/PageSettings';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { afterEach, describe, expect, it, vi } from 'vitest';

interface FakeEvent {
  preventDefault(): void;
  stopPropagation(): void;
}

class FakeButton {
  private readonly listeners: [string, (event: FakeEvent) => void][] = [];
  row: FakeRow | null = null;

  addEventListener(type: string, listener: (event: FakeEvent) => void): void {
    this.listeners.push([type, listener]);
  }

  setAttribute(): void {}

  remove(): void {
    if (this.row) this.row.buttons = this.row.buttons.filter((button) => button !== this);
  }

  click(): void {
    const event = { preventDefault: () => {}, stopPropagation: () => {} };
    for (const [type, listener] of this.listeners) if (type === 'click') listener(event);
  }
}

class FakeRow {
  buttons: FakeButton[] = [];
  readonly classList = { contains: () => this.isOnline };

  constructor(
    private readonly friend: string,
    public isOnline: boolean,
  ) {}

  querySelector(selector: string): unknown {
    if (selector === '.friends-name') return { firstChild: { textContent: `${this.friend} ` } };

    return this.buttons[0] ?? null;
  }

  append(button: FakeButton): void {
    button.row = this;
    this.buttons.push(button);
  }
}

function start(rows: FakeRow[]) {
  let onFrame = () => {};
  const partyInviteByName = vi.fn();
  const settings = {
    current: { ...DEFAULT_APP_SETTINGS.gameViews },
    onChange: () => {},
  };
  vi.stubGlobal('document', {
    querySelectorAll: () => rows,
    createElement: (tag: string) =>
      tag === 'button' ? new FakeButton() : { textContent: '', id: '' },
    head: { append: () => {} },
  });
  new FriendInviteController(
    settings as unknown as PageSettings,
    { onChangedFrame: (listener: () => void) => (onFrame = listener) } as unknown as DomObserver,
    { instance: { partyInviteByName } } as unknown as GameStateHook,
  ).init();

  return { settings, partyInviteByName, frame: () => onFrame() };
}

describe('FriendInviteController', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('adds one button to each online row only', () => {
    const online = new FakeRow('Ann Lee', true);
    const offline = new FakeRow('Bob', false);
    const { frame } = start([online, offline]);

    frame();
    frame();

    expect(online.buttons).toHaveLength(1);
    expect(offline.buttons).toHaveLength(0);
  });

  it('invites that friend once per click, and nothing before one', () => {
    const row = new FakeRow('Ann Lee', true);
    const { frame, partyInviteByName } = start([row]);
    frame();
    expect(partyInviteByName).not.toHaveBeenCalled();

    row.buttons[0]?.click();

    expect(partyInviteByName.mock.calls).toEqual([['Ann Lee']]);
  });

  it('removes the buttons when the setting is off', () => {
    const row = new FakeRow('Ann', true);
    const { frame, settings } = start([row]);
    frame();

    settings.current.friendInviteButton = false;
    frame();

    expect(row.buttons).toHaveLength(0);
  });
});
