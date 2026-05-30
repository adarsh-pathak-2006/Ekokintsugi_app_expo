const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "..");

const config = getDefaultConfig(projectRoot);
const wsShimPath = path.resolve(projectRoot, "src/shims/ws.ts");
const defaultResolveRequest = config.resolver.resolveRequest;

// Monorepo support: watch parent node_modules and folders
config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

config.resolver.alias = {
  ...(config.resolver.alias ?? {}),
  ws: wsShimPath,
};
config.resolver.extraNodeModules = {
  ...(config.resolver.extraNodeModules ?? {}),
  ws: wsShimPath,
};
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "ws") {
    return {
      filePath: wsShimPath,
      type: "sourceFile",
    };
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
