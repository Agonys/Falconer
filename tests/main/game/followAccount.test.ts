import type { DevToolsClient } from '@main/game/attachDevTools';
import { followAccount, isCharacterListUrl, isSignedOutUrl } from '@main/game/followAccount';
import { Logger } from '@main/logging/Logger';
import type { SiteAccount } from '@shared/views/GameViewAccount';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  for (const level of ['info', 'warn', 'error'] as const) vi.spyOn(Logger, level);
});

afterEach(() => {
  vi.restoreAllMocks();
});

const LIST_URL = 'https://huntera.com.br/api/characters';
const LIST_BODY = JSON.stringify({ characters: [{ name: 'Sekional' }, { name: 'Otag' }] });

function setUp(body = LIST_BODY) {
  let emit: (method: string, params: Record<string, unknown>) => void = () => undefined;
  let changeRoute: (url: string) => void = () => undefined;
  const devTools: DevToolsClient = {
    listen: (listener) => {
      emit = listener;
    },
    send: vi.fn(async () => ({ body, base64Encoded: false })),
  };
  const accounts: (SiteAccount | null)[] = [];
  followAccount(
    { devTools, onRouteChange: (listener) => (changeRoute = listener) },
    'game view slot-1',
    (account) => accounts.push(account),
  );

  const loadList = async (requestId: string, method = 'GET', status = 200): Promise<void> => {
    emit('Network.requestWillBeSent', { requestId, request: { url: LIST_URL, method } });
    emit('Network.responseReceived', { requestId, response: { status } });
    emit('Network.loadingFinished', { requestId });
    await vi.waitFor(() => undefined);
  };

  return {
    devTools,
    accounts,
    loadList,
    emit: (method: string, params: Record<string, unknown>) => emit(method, params),
    changeRoute: (url: string) => changeRoute(url),
  };
}

describe('followAccount', () => {
  it("reads the last character from the page's own character list", async () => {
    const { devTools, accounts, loadList } = setUp();
    await loadList('list-1');

    expect(devTools.send).toHaveBeenCalledWith('Network.getResponseBody', { requestId: 'list-1' });
    expect(accounts).toEqual([
      { lastPlayedName: 'Sekional', characterNames: ['Sekional', 'Otag'] },
    ]);
  });

  it('decodes a base64 body', async () => {
    const { devTools, accounts, loadList } = setUp();
    vi.mocked(devTools.send).mockResolvedValue({
      body: Buffer.from(LIST_BODY).toString('base64'),
      base64Encoded: true,
    });
    await loadList('list-1');

    expect(accounts).toEqual([
      { lastPlayedName: 'Sekional', characterNames: ['Sekional', 'Otag'] },
    ]);
  });

  it('leaves other requests and failed answers alone', async () => {
    const { devTools, accounts, loadList } = setUp();
    await loadList('create', 'POST');
    await loadList('refused', 'GET', 401);

    expect(devTools.send).not.toHaveBeenCalled();
    expect(accounts).toEqual([]);
  });

  it('says signed out on the login page, once', () => {
    const { accounts, changeRoute } = setUp();
    changeRoute('https://huntera.com.br/characters');
    expect(accounts).toEqual([]);

    changeRoute('https://huntera.com.br/login');
    changeRoute('https://huntera.com.br/');
    changeRoute('https://huntera.com.br/characters');

    expect(accounts).toEqual([null]);
  });
});

describe("followAccount, the site's sign-in check", () => {
  const AUTH_URL = 'https://huntera.com.br/api/auth/me';

  it('logs why a failed check puts the page on its login form', async () => {
    const { devTools, emit } = setUp('{"error":"rate_limited"}');
    emit('Network.requestWillBeSent', {
      requestId: 'me',
      request: { url: AUTH_URL, method: 'GET' },
    });
    emit('Network.responseReceived', {
      requestId: 'me',
      response: { url: AUTH_URL, status: 429, headers: { 'Retry-After': '30' } },
    });
    emit('Network.loadingFinished', { requestId: 'me' });

    await vi.waitFor(() => expect(Logger.warn).toHaveBeenCalled());
    expect(devTools.send).toHaveBeenCalledWith('Network.getResponseBody', { requestId: 'me' });
    expect(Logger.warn).toHaveBeenCalledWith(
      expect.stringContaining('sign-in check failed'),
      'HTTP 429, error "rate_limited", retry after 30 s',
    );
  });

  it('logs a check that got no answer', () => {
    const { emit } = setUp();
    emit('Network.requestWillBeSent', {
      requestId: 'me',
      request: { url: AUTH_URL, method: 'GET' },
    });
    emit('Network.loadingFailed', { requestId: 'me', errorText: 'net::ERR_CONNECTION_RESET' });

    expect(Logger.warn).toHaveBeenCalledWith(
      expect.stringContaining('got no answer'),
      'net::ERR_CONNECTION_RESET',
    );
  });

  it('reads nothing of a check that passed', async () => {
    const { devTools, emit } = setUp();
    emit('Network.requestWillBeSent', {
      requestId: 'me',
      request: { url: AUTH_URL, method: 'GET' },
    });
    emit('Network.responseReceived', { requestId: 'me', response: { url: AUTH_URL, status: 200 } });
    emit('Network.loadingFinished', { requestId: 'me' });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(devTools.send).not.toHaveBeenCalled();
    expect(Logger.warn).not.toHaveBeenCalled();
  });
});

describe('isCharacterListUrl', () => {
  it.each([
    { url: LIST_URL, isList: true },
    { url: 'https://huntera.com.br/api/characters/rename', isList: false },
    { url: 'https://example.com/api/characters', isList: false },
    { url: 'not a url', isList: false },
  ])('$url: $isList', ({ url, isList }) => {
    expect(isCharacterListUrl(url)).toBe(isList);
  });
});

describe('isSignedOutUrl', () => {
  it.each([
    { url: 'https://huntera.com.br/login', isSignedOut: true },
    { url: 'https://huntera.com.br/', isSignedOut: true },
    { url: 'https://huntera.com.br/characters', isSignedOut: false },
    { url: 'https://huntera.com.br/game', isSignedOut: false },
  ])('$url: $isSignedOut', ({ url, isSignedOut }) => {
    expect(isSignedOutUrl(url)).toBe(isSignedOut);
  });
});
