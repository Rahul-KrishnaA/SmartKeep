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

// The corrected build.gradle content for @react-native-voice/voice.
// Replaces the entire file to avoid any jcenter() / old AGP issues.
const FIXED_BUILD_GRADLE = `apply plugin: 'com.android.library'

repositories {
    mavenLocal()
    mavenCentral()
    google()
    maven {
        url "$projectDir/../node_modules/react-native/android"
    }
    maven {
        url "$projectDir/../../react-native/android"
    }
}

android {
    compileSdk 35
    buildToolsVersion "35.0.0"
    namespace "com.wenkesj.voice"

    defaultConfig {
        minSdkVersion 24
        targetSdkVersion 35
        versionCode 1
        versionName "1.0"
    }
    buildTypes {
        release {
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}

dependencies {
    implementation fileTree(dir: 'libs', include: ['*.jar'])
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.facebook.react:react-native:+'
}
`;

// Approach 2: Completely replace the library's build.gradle with a corrected version.
// Runs during expo prebuild, before Gradle is invoked.
function replaceVoiceBuildGradle(config) {
  return withDangerousMod(config, [
    'android',
    (config) => {
      const buildGradlePath = path.join(
        config.modRequest.projectRoot,
        'node_modules/@react-native-voice/voice/android/build.gradle'
      );

      if (fs.existsSync(buildGradlePath)) {
        fs.writeFileSync(buildGradlePath, FIXED_BUILD_GRADLE, 'utf8');
        console.log('[withVoiceGradleFix] Replaced @react-native-voice/voice build.gradle');
      } else {
        console.warn('[withVoiceGradleFix] build.gradle not found at', buildGradlePath);
      }

      return config;
    },
  ]);
}

module.exports = function withVoiceGradleFix(config) {
  config = addJcenterShimToSettings(config);
  config = replaceVoiceBuildGradle(config);
  return config;
};
