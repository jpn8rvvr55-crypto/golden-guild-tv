const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');
const config = getDefaultConfig(projectRoot);

config.watchFolders = [monorepoRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

const pdfLibEsm = path.join(monorepoRoot, 'node_modules/pdf-lib/dist/pdf-lib.esm.js');
const defaultResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'pdf-lib') {
    return { type: 'sourceFile', filePath: pdfLibEsm };
  }
  if (defaultResolve) return defaultResolve(context, moduleName, platform);
  return context.resolveRequest(context, moduleName, platform);
};

if (process.env.EXPO_TV === '1') {
  const originalSourceExts = config.resolver.sourceExts ?? [];
  config.resolver.sourceExts = [
    ...originalSourceExts.map((ext) => `tv.${ext}`),
    ...originalSourceExts,
  ];
}

module.exports = config;
