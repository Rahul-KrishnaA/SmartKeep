const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withVoiceGradleFix(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const buildGradlePath = path.join(
        config.modRequest.projectRoot,
        'node_modules/@react-native-voice/voice/android/build.gradle'
      );

      if (fs.existsSync(buildGradlePath)) {
        let content = fs.readFileSync(buildGradlePath, 'utf8');
        // Replace jcenter() with mavenCentral() everywhere
        content = content.replace(/jcenter\(\)/g, 'mavenCentral()');
        // Fix deprecated compileSdkVersion -> compileSdk
        content = content.replace(/compileSdkVersion\s/g, 'compileSdk ');
        // Update old default SDK versions
        content = content.replace('def DEFAULT_COMPILE_SDK_VERSION = 28', 'def DEFAULT_COMPILE_SDK_VERSION = 35');
        content = content.replace('def DEFAULT_BUILD_TOOLS_VERSION = "28.0.3"', 'def DEFAULT_BUILD_TOOLS_VERSION = "35.0.0"');
        content = content.replace('def DEFAULT_TARGET_SDK_VERSION = 28', 'def DEFAULT_TARGET_SDK_VERSION = 35');
        // Update minSdkVersion to match project minimum
        content = content.replace('minSdkVersion 15', 'minSdkVersion 24');
        fs.writeFileSync(buildGradlePath, content, 'utf8');
        console.log('✅ withVoiceGradleFix: patched @react-native-voice/voice build.gradle');
      } else {
        console.warn('⚠️ withVoiceGradleFix: build.gradle not found at', buildGradlePath);
      }

      return config;
    },
  ]);
};
