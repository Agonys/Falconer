/** @type {import('electron-builder').Configuration} */
export default {
  appId: 'io.github.agonys.falconer',
  productName: 'Falconer',
  directories: { output: 'release', buildResources: 'build' },
  files: ['out/**', 'package.json', '!node_modules/**'],
  electronLanguages: ['en-US', 'pt-BR'],

  win: { target: [{ target: 'nsis', arch: ['x64'] }], icon: 'build/icon.png' },

  linux: {
    target: [{ target: 'AppImage', arch: ['x64'] }],
    icon: 'build/icon.png',
    category: 'Game',
    executableName: 'falconer',
    // The window belongs to the AppImage's menu entry.
    syncDesktopName: true,
  },

  // biome-ignore lint/suspicious/noTemplateCurlyInString: electron-builder fills in ${ext}
  appImage: { artifactName: 'Falconer.${ext}' },

  nsis: {
    // biome-ignore lint/suspicious/noTemplateCurlyInString: electron-builder fills in ${ext}
    artifactName: 'Falconer.${ext}',
    oneClick: true,
    perMachine: false,
    // The data folder will hold the logins.
    deleteAppDataOnUninstall: false,
  },

  // The installed app runs no code from outside its app.asar. See docs/packaging.md
  electronFuses: {
    runAsNode: false,
    enableNodeOptionsEnvironmentVariable: false,
    enableNodeCliInspectArguments: false,
    enableEmbeddedAsarIntegrityValidation: true,
    onlyLoadAppFromAsar: true,
  },

  publish: { provider: 'github', owner: 'Agonys', repo: 'Falconer' },
};
