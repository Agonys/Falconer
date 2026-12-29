import { TEST_TABLES } from '@tests/core/protocol/createServerFrame';

/** In place of `extractProtocolCached`: the test's tables, once the site gave its page. */
export async function extractProtocolCached(fetchText: (path: string) => Promise<string>) {
  await fetchText('');

  return TEST_TABLES;
}

export const findSiteChunk = async () => '';
