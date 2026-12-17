import { resolve } from 'node:path';

import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

// Tests live in tests/, mirroring src/ (see docs/guides/testing.md).
export default defineConfig({
  plugins: [svelte({ configFile: resolve('svelte.config.mjs') })],
  resolve: {
    alias: {
      '@core': resolve('src/core'),
      '@features': resolve('src/features'),
      '@main': resolve('src/main'),
      '@page': resolve('src/page'),
      '@renderer': resolve('src/renderer/src'),
      '@shared': resolve('src/shared'),
      '@scripts': resolve('scripts'),
      '@tests': resolve('tests'),
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    // The window's log lines ([falconer] …) are expected output, not test noise.
    onConsoleLog: (message) => !message.startsWith('[falconer]'),
  },
});
