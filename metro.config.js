const fs = require('fs');
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);
const inputPath = fs.realpathSync.native(path.resolve(__dirname, 'global.css'));

module.exports = withNativeWind(config, { input: inputPath });
