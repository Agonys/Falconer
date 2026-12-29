import { vi } from 'vitest';

type Invoke = (channel: string, request?: unknown) => Promise<unknown>;

/**
 * The window's way to the main process, in a test's hands. `invoke` records what the window asks,
 * and answers with `answer`; `push` is main telling whoever subscribed last. `vi.unstubAllGlobals`
 * ends it.
 */
export function stubFalconerApi(answer: Invoke = async () => undefined) {
  let push: (payload: unknown) => void = () => undefined;
  const invoke = vi.fn(answer);
  const subscribe = (_channel: string, listener: typeof push) => {
    push = listener;

    return () => undefined;
  };
  vi.stubGlobal('window', { falconer: { invoke, subscribe } });

  return { invoke, push: (payload: unknown) => push(payload) };
}
