// babel-preset-expo (SDK 54) auto-applies the react-native-worklets plugin when
// react-native-reanimated is installed — required for Reanimated 4 worklets.
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
  };
};
