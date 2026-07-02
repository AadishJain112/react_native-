// babel.config.js
// Required for React Native Reanimated (used by navigation gestures).
// The reanimated plugin MUST be listed last.

module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'react-native-reanimated/plugin', // ← must be last
    ],
  };
};
