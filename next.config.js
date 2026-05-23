const path = require("path");
const webpack = require("webpack");

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    externalDir: true,
  },
  transpilePackages: [
    "@expo/html-elements",
    "@gluestack-style/react",
    "@gluestack-ui/config",
    "@gluestack-ui/overlay",
    "@gluestack-ui/provider",
    "@gluestack-ui/themed",
    "@gluestack-ui/toast",
    "@legendapp/motion",
    "next-intl",
    "use-intl",
  ],
  webpack: (config) => {
    config.resolve.alias["react-native$"] = "react-native-web";
    config.resolve.alias["react-native-svg$"] = path.resolve(
      __dirname,
      "src/shims/react-native-svg.tsx",
    );
    config.plugins.push(
      new webpack.DefinePlugin({
        __DEV__: JSON.stringify(process.env.NODE_ENV !== "production"),
      }),
    );

    return config;
  },
};

module.exports = nextConfig;
