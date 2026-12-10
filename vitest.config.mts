import { resolve } from 'node:path';

import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

// Tests live in tests/, mirroring src/ (see AGENT.md, "Tests").
export default defineConfig({
  plugins: [svelte({ configFile: resolve('svelte.config.mjs') })],
  resolve: { alias: { '@renderer': resolve('src/renderer/src'), '@tests': resolve('tests') } },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
