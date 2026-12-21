// Expo app config. This replaces app.json (every value from it is kept below).
// It is a .js file so secrets come from the environment and never from the repo.
//
// Environment variables (set them in EAS, see docs/release/release-checklist.md):
//   EXPO_PUBLIC_SUPABASE_URL        the Supabase project URL
//   EXPO_PUBLIC_SUPABASE_ANON_KEY   the Supabase anon (public) key
//   GOOGLE_MAPS_ANDROID_API_KEY     Google Maps SDK for Android key (partner map)
// Optional:
//   EXPO_PUBLIC_SENTRY_DSN          crash reporting, a no-op when unset
//   GOOGLE_SERVICES_JSON            path to google-services.json (an EAS file
//                                   variable), needed for push notifications on Android
//
// A production EAS build (EAS_BUILD_PROFILE === 'production') stops with a clear
// error if one of the three required variables is missing. Without this check
// src/lib/supabase.js would quietly fall back to its placeholder URL and the
// store build would ship pointing at nothing.

const IS_PRODUCTION_BUILD = process.env.EAS_BUILD_PROFILE === 'production'

// The Maps key is only used by the Android build, so an iOS build does not need
// it. EAS sets EAS_BUILD_PLATFORM to ios or android. Locally it is unset, and
// then every key is checked.
const BUILD_PLATFORM = process.env.EAS_BUILD_PLATFORM
const REQUIRED_FOR_PRODUCTION = [
  'EXPO_PUBLIC_SUPABASE_URL',
  'EXPO_PUBLIC_SUPABASE_ANON_KEY',
  ...(BUILD_PLATFORM === 'ios' ? [] : ['GOOGLE_MAPS_ANDROID_API_KEY']),
]

if (IS_PRODUCTION_BUILD) {
  const missing = REQUIRED_FOR_PRODUCTION.filter(name => !String(process.env[name] || '').trim())
  if (missing.length > 0) {
    throw new Error(
      `Production build stopped. These environment variables are missing: ${missing.join(', ')}. ` +
      'Set them for the production profile in EAS (eas env:create, or expo.dev > Project > Environment variables) and build again. ' +
      'See docs/release/release-checklist.md.'
    )
  }
}

// Push on Android needs google-services.json. The build still works without it
// (the app just cannot get a push token and carries on), so this is a warning,
// not a stop.
if (IS_PRODUCTION_BUILD && BUILD_PLATFORM === 'android' && !String(process.env.GOOGLE_SERVICES_JSON || '').trim()) {
  // eslint-disable-next-line no-console
  console.warn('[UBP] GOOGLE_SERVICES_JSON is not set. This Android build will not receive push notifications.')
}

const googleMapsKey = String(process.env.GOOGLE_MAPS_ANDROID_API_KEY || '').trim()

const PHOTO_LIBRARY_TEXT =
  'UniBlueprint needs access to your photo library so you can choose a profile picture, or a photo or clip for a post or listing.'
// The camera is used in two places: Live, and scanning QR codes for partner
// passes and Priority tickets (only after a tap on Scan). The words match what
// the screens say before the system prompt.
const CAMERA_TEXT =
  'UniBlueprint uses your camera only when you open Live, or when you tap Scan to read a QR code for a pass or ticket. It never records in the background.'
const CALENDAR_TEXT =
  'UniBlueprint reads the events in the calendars you choose, only to show them on your UBP Calendar. It never changes or deletes them, and they stay on your phone.'
const LOCATION_TEXT =
  'UniBlueprint uses your location, only when you tap "Find Near Me", to show Lifestyle partners and coaches near you on the map.'

module.exports = {
  name: 'UniBlueprint',
  slug: 'uniblueprint',
  scheme: 'uniblueprint',
  version: '1.0.0',
  // Over the air updates (expo-updates). JS and asset changes can reach phones without a store review.
  // The runtime version follows the app version, so an update only reaches builds it was made for.
  runtimeVersion: { policy: 'appVersion' },
  updates: {
    url: 'https://u.expo.dev/69a062e2-f045-44c6-aeed-81e557ab3575',
    // Wait up to 3 seconds at launch for a new update, so a first open already runs the latest code.
    // This is baked into the store build, so it only takes effect in a new build.
    fallbackToCacheTimeout: 3000,
  },
  sdkVersion: '58.0.0',
  orientation: 'portrait',
  // "automatic" so the in-app Appearance setting (System, Light, Dark) can follow
  // the phone. It was "light", which locks the whole app to light on iOS and
  // makes System mean Light. See src/context/ThemeContext.jsx.
  userInterfaceStyle: 'automatic',
  icon: './assets/icon.png',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.uniblueprint.app',
    infoPlist: {
      NSPhotoLibraryUsageDescription: PHOTO_LIBRARY_TEXT,
      NSCameraUsageDescription: CAMERA_TEXT,
      NSLocationWhenInUseUsageDescription: LOCATION_TEXT,
    },
    config: {
      usesNonExemptEncryption: false,
    },
    // What the app collects, as Apple's privacy manifest wants it. Everything is
    // linked to the account and none of it is used for tracking.
    //   Email, name, user id: sign up and the account.
    //   Photos or videos: profile picture, post photos, clips, and Live camera
    //   moments (a back and a front camera photo, shown for 24 hours, then kept
    //   in a private archive only the poster can see). The camera is used only
    //   inside Live and no microphone is used, so no extra category is needed.
    //   Other user content: posts, comments, profile text, listings.
    //   Other data types: date of birth, course, college and interests on the profile.
    //   Emails or text messages: chat messages between members.
    //   Device ID: the push notification token, saved so we can notify the person.
    //   Product interaction: which partner cards and offers a member opens (activity_events).
    //   Other financial info: budget goals a member saves to their account (budget_goals).
    //   Other diagnostic data: error reports, only when a Sentry DSN is set.
    //   Crash data: only when a Sentry DSN is set (EXPO_PUBLIC_SENTRY_DSN).
    // Calendar: the member's own events and goal dates are saved to their
    // account (Other User Content, already listed). Events read from this
    // phone's calendar are read on the phone each time, are never uploaded and
    // are not listed as collected. A pasted .ics link is fetched by the phone
    // directly from the address the member typed.
    // Location is read on the phone only when the person taps Find Near Me, to
    // sort partners by distance. It is never sent to a server, so it is not
    // listed as collected. If that ever changes, add PreciseLocation here.
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyTrackingDomains: [],
      NSPrivacyCollectedDataTypes: [
        collected('NSPrivacyCollectedDataTypeEmailAddress'),
        collected('NSPrivacyCollectedDataTypeName'),
        collected('NSPrivacyCollectedDataTypeUserID'),
        collected('NSPrivacyCollectedDataTypePhotosorVideos'),
        collected('NSPrivacyCollectedDataTypeOtherUserContent'),
        collected('NSPrivacyCollectedDataTypeOtherDataTypes'),
        collected('NSPrivacyCollectedDataTypeEmailsOrTextMessages'),
        collected('NSPrivacyCollectedDataTypeDeviceID'),
        collected('NSPrivacyCollectedDataTypeCrashData'),
        collected('NSPrivacyCollectedDataTypeProductInteraction'),
        collected('NSPrivacyCollectedDataTypeOtherFinancialInfo'),
        collected('NSPrivacyCollectedDataTypeOtherDiagnosticData'),
      ],
      NSPrivacyAccessedAPITypes: [
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
          NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp',
          NSPrivacyAccessedAPITypeReasons: ['C617.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime',
          NSPrivacyAccessedAPITypeReasons: ['35F9.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace',
          NSPrivacyAccessedAPITypeReasons: ['E174.1'],
        },
      ],
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#F5F0E8',
    },
    package: 'com.uniblueprint.app',
    // Location (Find Near Me), read only calendar access (Calendar import) and the
    // camera (Live only). Photo picking uses the system picker. The microphone and
    // write storage are never used, so they are blocked even if a library asks.
    permissions: [
      'ACCESS_COARSE_LOCATION',
      'ACCESS_FINE_LOCATION',
      'READ_CALENDAR',
      'CAMERA',
      // Android 13 and above need this declared before the app can ask to send notifications.
      'POST_NOTIFICATIONS',
    ],
    blockedPermissions: [
      'android.permission.RECORD_AUDIO',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      // The Calendar only reads this phone's calendar. It never writes to it.
      'android.permission.WRITE_CALENDAR',
      // Added by default for development tools. Not needed and not wanted in a store build.
      'android.permission.SYSTEM_ALERT_WINDOW',
      // The app has no ad network, so it never reads the advertising ID. Blocking it keeps the Play Console answer a plain No.
      'com.google.android.gms.permission.AD_ID',
      // expo-sensors declares this for its step counter. The app only has an
      // accelerometer hook, which is switched off. Blocking it keeps the build
      // out of Google's activity recognition (health) permission review.
      'android.permission.ACTIVITY_RECOGNITION',
    ],
    // Push notifications on Android need Firebase. Add the file as an EAS file
    // variable named GOOGLE_SERVICES_JSON.
    ...(process.env.GOOGLE_SERVICES_JSON ? { googleServicesFile: process.env.GOOGLE_SERVICES_JSON } : {}),
    // The key comes from the environment. With no key (local development) the
    // block is left out, so no placeholder text is ever written into the app.
    ...(googleMapsKey ? { config: { googleMaps: { apiKey: googleMapsKey } } } : {}),
  },
  web: {
    bundler: 'metro',
    favicon: './assets/favicon.png',
  },
  extra: {
    eas: {
      projectId: '69a062e2-f045-44c6-aeed-81e557ab3575',
    },
  },
  owner: 'uniblueprint',
  plugins: [
    'expo-font',
    'expo-status-bar',
    [
      'expo-splash-screen',
      {
        // Plain navy, no logo. The app's own opening animation (src/components/ui/LoadingScreen.jsx)
        // draws everything, so the phone's small splash logo never shows before it.
        image: './assets/splash-navy.png',
        backgroundColor: '#10213A',
        resizeMode: 'contain',
      },
    ],
    [
      'expo-notifications',
      {
        // Android status bar icon: white mark on a clear background. Without it
        // Android shows the app icon as a grey square.
        icon: './assets/notification-icon.png',
        color: '#10213A',
        // aps-environment: "production" for store builds, "development" otherwise.
        mode: IS_PRODUCTION_BUILD ? 'production' : 'development',
      },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission: LOCATION_TEXT,
        // When in use only. These three would otherwise be written with the
        // generic text "Allow UniBlueprint to access your location" and a
        // reviewer would ask why Always and motion access are in the app.
        locationAlwaysAndWhenInUsePermission: false,
        locationAlwaysPermission: false,
        motionUsagePermission: false,
        locationFullAccuracyPermission: false,
      },
    ],
    [
      // Photo library only. The picker never opens the camera (Live has its own
      // camera screen), and it uses the same camera words so the two plugins
      // never write different text for the same permission.
      'expo-image-picker',
      {
        photosPermission: PHOTO_LIBRARY_TEXT,
        cameraPermission: CAMERA_TEXT,
        microphonePermission: false,
      },
    ],
    [
      // Camera for Live only. No microphone and no audio recording.
      'expo-camera',
      {
        cameraPermission: CAMERA_TEXT,
        microphonePermission: false,
        recordAudioAndroid: false,
      },
    ],
    [
      // Read only. The member picks which calendars to show, after an
      // explainer in the Calendar import sheet. No reminders access.
      'expo-calendar',
      {
        calendarPermission: CALENDAR_TEXT,
        remindersPermission: false,
      },
    ],
    [
      // Motion permission off. expo-sensors is only used by the wallet card tilt
      // and shake, which is switched off, and it would otherwise add the pedometer
      // (Core Motion) and a motion usage text that the app cannot explain.
      'expo-sensors',
      { motionPermission: false },
    ],
    '@sentry/react-native',
  ],
}

function collected(type) {
  return {
    NSPrivacyCollectedDataType: type,
    NSPrivacyCollectedDataTypeLinked: true,
    NSPrivacyCollectedDataTypeTracking: false,
    NSPrivacyCollectedDataTypePurposes: ['NSPrivacyCollectedDataTypePurposeAppFunctionality'],
  }
}
