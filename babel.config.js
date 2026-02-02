module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: [
      // Giữ reanimated ở dòng cuối cùng
      "react-native-reanimated/plugin",
    ],
  };
};
