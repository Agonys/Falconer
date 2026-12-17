import { extractProtocol, readProtocolTables } from '@core/protocol/extractProtocol';
import { describe, expect, it } from 'vitest';

/**
 * The parts of the game's socket chunk the extractor reads, in the minified shapes of the live
 * one (2026-12-11), with made-up names and numbers. The game's own code isn't kept in the repo.
 */
const SOCKET_CHUNK = [
  'var Qa={"action-bar-presets":1,"arena-status":6,broadcast:107,"chat-message":12,coins:14,"creature-appear":15,welcome:93},',
  'Rb={"arena-prize-pick":1,authenticate:2,"battle-settings":3,ping:58};',
  'var Zx=Hy(Qa),Ge=987654321;function We(r,e){let t=(e^Ge)>>>0;t===0&&(t=Ge);}',
  // biome-ignore lint/suspicious/noTemplateCurlyInString: a fake minified game script, not a template
  'function Ke(r){return`${r}+e7`}var wt=Ke("1.2.3"),bt=5e3;',
  'class S{connect(){let e=new WebSocket(this.url());e.binaryType="arraybuffer",',
  'this.send({type:"authenticate",clientVersion:wt,ticket:this.ticket??""})}}',
].join('');

const EXPECTED = {
  clientVersion: '1.2.3+e7',
  maskKey: 987_654_321,
  incoming: {
    'action-bar-presets': 1,
    'arena-status': 6,
    broadcast: 107,
    'chat-message': 12,
    coins: 14,
    'creature-appear': 15,
    welcome: 93,
  },
  outgoing: { 'arena-prize-pick': 1, authenticate: 2, 'battle-settings': 3, ping: 58 },
};

describe('readProtocolTables', () => {
  it('reads the version, mask key and both tables by shape', () => {
    expect(readProtocolTables(SOCKET_CHUNK)).toEqual(EXPECTED);
  });

  it('throws when the chunk changed shape', () => {
    const withoutKey = SOCKET_CHUNK.replace('(e^Ge)>>>0', '(e^Ge)|0');

    expect(() => readProtocolTables(withoutKey)).toThrow('No mask key');
  });
});

describe('extractProtocol', () => {
  it('walks from the page through linked chunks to the socket chunk', async () => {
    const site: Record<string, string> = {
      '': '<script src="main-AB12.js" type="module"></script>',
      'main-AB12.js': 'import"./chunk-AAA1.js";import("./chunk-BBB2.js")',
      'chunk-AAA1.js': 'import"./chunk-AAA1.js";export const x=1',
      'chunk-BBB2.js': SOCKET_CHUNK,
    };
    const fetched: string[] = [];
    const tables = await extractProtocol(async (path) => {
      fetched.push(path);

      return site[path] ?? '';
    });

    expect(tables).toEqual(EXPECTED);
    expect(fetched).toEqual(['', 'main-AB12.js', 'chunk-AAA1.js', 'chunk-BBB2.js']);
  });

  it('throws when no chunk opens the socket', async () => {
    const fetchText = async (path: string) => (path === '' ? 'src="main-AB12.js"' : 'nothing');

    await expect(extractProtocol(fetchText)).rejects.toThrow('No chunk with binaryType');
  });
});
