import { extractProtocolCached, forgetCachedProtocol } from '@core/protocol/extractProtocolCached';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/** A made-up site: its page names an entry script, which holds the socket chunk's marker. */
function createSite(entryName: string, version: string) {
  const files: Record<string, string> = {
    '': `<script src="${entryName}"></script>`,
    [entryName]: [
      'var Qa={"creature-appear":15,welcome:93},Rb={authenticate:2,ping:58};',
      'var Zx=Hy(Qa),Ge=987654321;function We(r,e){let t=(e^Ge)>>>0;}',
      `function Ke(r){return\`\${r}+e7\`}var wt=Ke("${version}");`,
      'class S{connect(){let e=new WebSocket(u);e.binaryType="arraybuffer",',
      'this.send({type:"authenticate",clientVersion:wt})}}',
    ].join(''),
  };

  return vi.fn(async (path: string) => files[path] ?? '');
}

describe('extractProtocolCached', () => {
  beforeEach(forgetCachedProtocol);

  it('reads the scripts once while the entry keeps its name', async () => {
    const site = createSite('main-AAAA.js', '1.0.0');
    await extractProtocolCached(site);
    site.mockClear();

    const tables = await extractProtocolCached(site);

    expect(tables.clientVersion).toBe('1.0.0+e7');
    expect(site.mock.calls).toEqual([['']]);
  });

  it('reads again when a release renames the entry', async () => {
    await extractProtocolCached(createSite('main-AAAA.js', '1.0.0'));

    const tables = await extractProtocolCached(createSite('main-BBBB.js', '1.1.0'));

    expect(tables.clientVersion).toBe('1.1.0+e7');
  });

  it('does not keep a failed read', async () => {
    const broken = vi.fn(async (path: string) =>
      path === '' ? '<script src="main-AAAA.js">' : '',
    );
    await expect(extractProtocolCached(broken)).rejects.toThrow();

    const tables = await extractProtocolCached(createSite('main-AAAA.js', '1.0.0'));

    expect(tables.clientVersion).toBe('1.0.0+e7');
  });
});
