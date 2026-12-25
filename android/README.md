# ZuriFlix Android / Android TV foundation

This is a Kotlin Android WebView wrapper foundation for phones and Android TV devices. It is not yet a complete native streaming client, Play Store release, Android TV certified app, DRM client or background-audio service.

## Build

1. Open this `android/` folder in Android Studio with JDK 17 and Android SDK 35 installed.
2. Add `ZURIFLIX_BASE_URL=https://your-real-domain` to `~/.gradle/gradle.properties` (or supply the Gradle project property in CI). Do not commit a real private endpoint or credentials.
3. Sync Gradle and build the debug APK. Test phone touch controls and Android TV D-pad focus separately.
4. Before store distribution, add a proper branded icon/theme, privacy disclosures, signed release key, Play Console listing, accessibility review, device testing and security review.

The wrapper only loads HTTPS pages on the configured host. External links are blocked in this minimal foundation. It keeps WebView media playback behind the normal user-gesture policy. Native MediaSession integration, Widevine provisioning, offline playback, store review and device certification are not implemented here.
