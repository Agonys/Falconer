import type { DevToolsClient } from '@main/game/attachDevTools';
import { followAccount, isCharacterListUrl, isSignedOutUrl } from '@main/game/followAccount';
import type { SiteAccount } from '@shared/views/GameViewAccount';
import { describe, expect, it, vi } from 'vitest';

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
    { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
    (account) => accounts.push(account),
  );

  const loadList = async (requestId: string, method = 'GET', status = 200): Promise<void> => {
    emit('Network.requestWillBeSent', { requestId, request: { url: LIST_URL, method } });
    emit('Network.responseReceived', { requestId, response: { status } });
    emit('Network.loadingFinished', { requestId });
    await vi.waitFor(() => undefined);
  };

  return { devTools, accounts, loadList, changeRoute: (url: string) => changeRoute(url) };
}

describe('followAccount', () => {
  it("reads the last character from the page's own character list", async () => {
    const { devTools, accounts, loadList } = setUp();
    await loadList('list-1');

    expect(devTools.send).toHaveBeenCalledWith('Network.getResponseBody', { requestId: 'list-1' });
    expect(accounts).toEqual([{ lastPlayedName: 'Sekional' }]);
  });

  it('decodes a base64 body', async () => {
    const { devTools, accounts, loadList } = setUp();
    vi.mocked(devTools.send).mockResolvedValue({
      body: Buffer.from(LIST_BODY).toString('base64'),
      base64Encoded: true,
    });
    await loadList('list-1');

    expect(accounts).toEqual([{ lastPlayedName: 'Sekional' }]);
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
    changeRoute('https://huntera.com.br/login');
    changeRoute('https://huntera.com.br/');
    changeRoute('https://huntera.com.br/characters');

    expect(accounts).toEqual([null]);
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
