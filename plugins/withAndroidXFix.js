const { withAndroidManifest, withGradleProperties } = require('@expo/config-plugins');

/**
 * Fixes AndroidX / old Support Library conflicts:
 * 1. Adds tools:replace="android:appComponentFactory" to <application> in AndroidManifest
 * 2. Adds android.enableJetifier=true to gradle.properties
 */
function withManifestFix(config) {
  return withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application?.[0];
    if (application) {
      application.$['android:appComponentFactory'] =
        'androidx.core.app.CoreComponentFactory';
      application.$['tools:replace'] = [
        application.$['tools:replace'],
        'android:appComponentFactory',
      ]
        .filter(Boolean)
        .join(',');
    }
    return config;
  });
}

function withJetifier(config) {
  return withGradleProperties(config, (config) => {
    const props = config.modResults;
    const hasJetifier = props.some(
      (p) => p.type === 'property' && p.key === 'android.enableJetifier'
    );
    if (!hasJetifier) {
      props.push({
        type: 'property',
        key: 'android.enableJetifier',
        value: 'true',
      });
    }
    return config;
  });
}

module.exports = function withAndroidXFix(config) {
  config = withManifestFix(config);
  config = withJetifier(config);
  return config;
};
