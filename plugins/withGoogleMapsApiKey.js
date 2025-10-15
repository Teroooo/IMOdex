const {
  withAndroidManifest,
  AndroidConfig,
} = require("@expo/config-plugins");

const withGoogleMapsApiKey = (config) => {
  return withAndroidManifest(config, async (config) => {
    const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
    
    if (!apiKey) {
      console.warn(
        "⚠️  EXPO_PUBLIC_GOOGLE_MAPS_API_KEY not found in environment variables"
      );
      return config;
    }

    const androidManifest = config.modResults;
    const application = androidManifest.manifest.application?.[0];

    if (!application) {
      console.warn("⚠️  AndroidManifest.xml application element not found");
      return config;
    }

    // Remove existing Google Maps API key meta-data if present
    if (application["meta-data"]) {
      application["meta-data"] = application["meta-data"].filter(
        (meta) => meta.$["android:name"] !== "com.google.android.geo.API_KEY"
      );
    } else {
      application["meta-data"] = [];
    }

    // Add Google Maps API key meta-data
    application["meta-data"].push({
      $: {
        "android:name": "com.google.android.geo.API_KEY",
        "android:value": apiKey,
      },
    });

    console.log("✅ Google Maps API key injected into AndroidManifest.xml");

    return config;
  });
};

module.exports = withGoogleMapsApiKey;
