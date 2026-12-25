import { resolve } from 'node:path';

import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'electron-vite';
import { build, type Plugin, type Rolldown } from 'vite';

const SHARED_ALIAS = { '@shared': resolve('src/shared') };

const PAGE_SCRIPT_ID = 'virtual:page-script';
const RESOLVED_PAGE_SCRIPT_ID = `\0${PAGE_SCRIPT_ID}`;

/**
 * The game page's tweaks (`src/page/main.ts`) as one self-contained script, imported by main as
 * a string (`virtual:page-script`): main runs it in each game view (`runPageTweaks`).
 */
function pageScript(): Plugin {
  return {
    name: 'falconer-page-script',
    resolveId: (id) => (id === PAGE_SCRIPT_ID ? RESOLVED_PAGE_SCRIPT_ID : null),
    async load(id) {
      if (id !== RESOLVED_PAGE_SCRIPT_ID) return null;

      const result = await build({
        configFile: false,
        logLevel: 'warn',
        resolve: {
          alias: {
            ...SHARED_ALIAS,
            '@page': resolve('src/page'),
            '@features': resolve('src/features'),
          },
        },
        build: {
          write: false,
          // Minified below instead, so the licences can stay.
          minify: false,
          lib: { entry: resolve('src/page/main.ts'), formats: ['iife'], name: 'falconerTweaks' },
          // Licences in `/*! */` comments (Lucide's, in the simple icons) stay in the script.
          rolldownOptions: {
            output: {
              minify: { compress: true, mangle: true, codegen: { legalComments: 'inline' } },
            },
          },
        },
      });
      const outputs = Array.isArray(result) ? result : [result];
      const chunk = outputs
        .flatMap((output) => ('output' in output ? output.output : []))
        .find((file): file is Rolldown.OutputChunk => file.type === 'chunk');
      if (!chunk) throw new Error('The page script was not built');

      // A tweak changed in development rebuilds main, which reloads the app.
      for (const file of chunk.moduleIds) {
        if (!file.startsWith('\0')) this.addWatchFile(file);
      }

      return `export default ${JSON.stringify(chunk.code)};`;
    },
  };
}

/**
 * A sandboxed preload can't `require` anything but `electron`: one that would load a shared chunk
 * (two preloads importing the same module) fails to build instead of failing at run time.
 */
function selfContainedPreloads(): Plugin {
  return {
    name: 'falconer-self-contained-preloads',
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        // `electron` is external: only the bundle's own chunks are files to load.
        const chunks = file.type === 'chunk' ? file.imports.filter((name) => name in bundle) : [];
        if (chunks.length > 0)
          this.error(
            `preload ${file.fileName} needs ${chunks.join(', ')}: a sandboxed preload must be one file. Keep what two preloads share out of them.`,
          );
      }
    },
  };
}

export default defineConfig({
  main: {
    resolve: {
      alias: { ...SHARED_ALIAS, '@main': resolve('src/main'), '@core': resolve('src/core') },
    },
    build: { rollupOptions: { input: resolve('src/main/index.ts') } },
    plugins: [pageScript()],
  },
  preload: {
    resolve: { alias: SHARED_ALIAS },
    // Sandboxed preloads must be CommonJS.
    build: {
      rollupOptions: {
        // The app's own pages, the game views' (send only, docs/page-tweaks.md), the Twitch player's.
        input: {
          index: resolve('src/preload/index.ts'),
          game: resolve('src/preload/game.ts'),
          // Minimal mode's Twitch players, in each player frame (`TwitchPlayers`).
          twitchPlayer: resolve('src/preload/twitchPlayer.ts'),
        },
        output: { format: 'cjs', entryFileNames: '[name].js' },
      },
    },
    plugins: [selfContainedPreloads()],
  },
  renderer: {
    root: resolve('src/renderer'),
    resolve: {
      alias: {
        ...SHARED_ALIAS,
        '@renderer': resolve('src/renderer/src'),
        '@features': resolve('src/features'),
      },
    },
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
