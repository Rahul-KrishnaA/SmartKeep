const { withSettingsGradle, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

// Approach 1: Inject a Groovy metaClass shim into settings.gradle so that
// jcenter() is available as an alias for mavenCentral() before any subproject
// build scripts are evaluated. This works at the Gradle level and is the most
// reliable fix for Gradle 9 removing the jcenter() method.
function addJcenterShimToSettings(config) {
  return withSettingsGradle(config, (config) => {
    if (!config.modResults.contents.includes('// jcenter-compat-shim')) {
      config.modResults.contents += `
// jcenter-compat-shim: redirect jcenter() -> mavenCentral() for old libraries
import org.gradle.api.internal.artifacts.dsl.DefaultRepositoryHandler
DefaultRepositoryHandler.metaClass.jcenter = { -> delegate.mavenCentral() }
`;
    }
    return config;
  });
}

// Approach 2: Directly patch the library's build.gradle in node_modules.
// Runs during expo prebuild, before Gradle is invoked.
function patchVoiceBuildGradle(config) {
  return withDangerousMod(config, [
    'android',
    (config) => {
      const buildGradlePath = path.join(
        config.modRequest.projectRoot,
        'node_modules/@react-native-voice/voice/android/build.gradle'
      );

      if (fs.existsSync(buildGradlePath)) {
        let content = fs.readFileSync(buildGradlePath, 'utf8');

        // Replace jcenter() with mavenCentral() everywhere
        content = content.replace(/jcenter\(\)/g, 'mavenCentral()');

        // Fix compileSdkVersion declaration (NOT references like rootProject.compileSdkVersion)
        content = content.replace(
          'compileSdkVersion rootProject.hasProperty(\'compileSdkVersion\') ? rootProject.compileSdkVersion : DEFAULT_COMPILE_SDK_VERSION',
          'compileSdk rootProject.hasProperty(\'compileSdkVersion\') ? rootProject.compileSdkVersion : DEFAULT_COMPILE_SDK_VERSION'
        );

        // Update stale default SDK versions
        content = content.replace('def DEFAULT_COMPILE_SDK_VERSION = 28', 'def DEFAULT_COMPILE_SDK_VERSION = 35');
        content = content.replace('def DEFAULT_BUILD_TOOLS_VERSION = "28.0.3"', 'def DEFAULT_BUILD_TOOLS_VERSION = "35.0.0"');
        content = content.replace('def DEFAULT_TARGET_SDK_VERSION = 28', 'def DEFAULT_TARGET_SDK_VERSION = 35');
        content = content.replace('minSdkVersion 15', 'minSdkVersion 24');

        fs.writeFileSync(buildGradlePath, content, 'utf8');
        console.log('[withVoiceGradleFix] Patched @react-native-voice/voice build.gradle');
      } else {
        console.warn('[withVoiceGradleFix] build.gradle not found, skipping patch');
      }

      return config;
    },
  ]);
}

module.exports = function withVoiceGradleFix(config) {
  config = addJcenterShimToSettings(config);
  config = patchVoiceBuildGradle(config);
  return config;
};
