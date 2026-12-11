import { resolve } from 'node:path';

import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'electron-vite';

const SHARED_ALIAS = { '@shared': resolve('src/shared') };

export default defineConfig({
  main: {
    resolve: {
      alias: { ...SHARED_ALIAS, '@main': resolve('src/main'), '@core': resolve('src/core') },
    },
    build: { rollupOptions: { input: resolve('src/main/index.ts') } },
  },
  preload: {
    resolve: { alias: SHARED_ALIAS },
    // Sandboxed preloads must be CommonJS.
    build: {
      rollupOptions: {
        input: resolve('src/preload/index.ts'),
        output: { format: 'cjs', entryFileNames: '[name].js' },
      },
    },
  },
  renderer: {
    root: resolve('src/renderer'),
    resolve: { alias: { ...SHARED_ALIAS, '@renderer': resolve('src/renderer/src') } },
    build: {
      minify: true,
      rollupOptions: {
        input: {
          index: resolve('src/renderer/index.html'),
          update: resolve('src/renderer/update.html'),
          overlay: resolve('src/renderer/overlay.html'),
        },
      },
    },
    plugins: [tailwindcss(), svelte({ configFile: resolve('svelte.config.mjs') })],
  },
});
