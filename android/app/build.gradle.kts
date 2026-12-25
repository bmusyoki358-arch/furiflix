plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.zuriflix.app"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.zuriflix.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 70
        versionName = "7.0.0"
        // Set this in ~/.gradle/gradle.properties or CI secrets; never commit production URLs.
        buildConfigField("String", "ZURIFLIX_BASE_URL", "\"${providers.gradleProperty("ZURIFLIX_BASE_URL").orElse("https://YOUR-ZURIFLIX-DOMAIN").get()}\"")
    }
    buildFeatures { buildConfig = true }
}
