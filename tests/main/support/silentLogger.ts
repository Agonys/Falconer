/** In place of main's: `vi.mock('@main/logging/Logger', () => import('@tests/main/support/silentLogger'))`. */
export const Logger = { info: () => {}, warn: () => {}, debug: () => {}, error: () => {} };
