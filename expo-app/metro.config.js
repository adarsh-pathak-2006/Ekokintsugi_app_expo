const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const wsShimPath = path.resolve(__dirname, "src/shims/ws.ts");
const defaultResolveRequest = config.resolver.resolveRequest;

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
