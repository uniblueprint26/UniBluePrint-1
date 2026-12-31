import { useCallback, useEffect, useMemo, useState } from 'react'
import { Platform } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import * as SplashScreen from 'expo-splash-screen'
import { DMSerifDisplay_400Regular, DMSerifDisplay_400Regular_Italic } from '@expo-google-fonts/dm-serif-display'
// Per-weight subpath imports: the package root requires all 18 faces, which
// would bundle ~1MB of fonts the app never uses.
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular'
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium'
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold'
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold'
// Partner-brand fonts — not UniBlueprint's own type, loaded globally so any
// partner-branded screen (CourseCompass today, Priority later) can use them
// without each screen managing its own font loading.
// These two packages are flat (no per-weight folders), so each face is imported
// from its own file. The package root would bundle every weight (about 1.7MB).
import CrimsonPro_600SemiBold from '@expo-google-fonts/crimson-pro/CrimsonPro_600SemiBold.ttf'
import CrimsonPro_700Bold from '@expo-google-fonts/crimson-pro/CrimsonPro_700Bold.ttf'
import Outfit_400Regular from '@expo-google-fonts/outfit/Outfit_400Regular.ttf'
import Outfit_500Medium from '@expo-google-fonts/outfit/Outfit_500Medium.ttf'
import Outfit_600SemiBold from '@expo-google-fonts/outfit/Outfit_600SemiBold.ttf'
import { useFonts } from 'expo-font'
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { AuthProvider } from './src/context/AuthContext'
import { ThemeProvider, useTheme } from './src/context/ThemeContext'
import RootNavigator from './src/navigation'
import { linking } from './src/navigation/linking'
import { navigationRef } from './src/navigation/navigationRef'
import LoadingScreen from './src/components/ui/LoadingScreen'
import ErrorBoundary from './src/components/ErrorBoundary'
import ReportProvider from './src/components/safety/ReportProvider'
import { ChoiceSheetHost } from './src/components/ui/ChoiceSheet'
import OfflineBanner from './src/components/ui/OfflineBanner'
import UpdateBanner from './src/components/ui/UpdateBanner'
import { refreshAppFlags } from './src/hooks/useAppFlags'
import { startRoster } from './src/lib/roster'
import { installWebAlert } from './src/lib/webAlert'

// DEV ONLY card gallery, for screenshots of the real card and coach components on web.
// Loaded only when this is the web build AND a dev build (__DEV__), so it is never in a
// release bundle and never part of the native navigator.
const CardGallery = (__DEV__ && Platform.OS === 'web') ? require('./src/dev/CardGallery').default : null
function isGalleryPath() {
  try { return typeof window !== 'undefined' && window.location.pathname.startsWith('/__cards') } catch { return false }
}

// DEV ONLY (web dev server): lets browser tests drive navigation from the console,
// for example window.__nav.navigate('Home', { screen: 'Notifications' }).
if (__DEV__ && Platform.OS === 'web' && typeof window !== 'undefined') window.__nav = navigationRef

// Alert.alert does nothing on the web build. This gives it a browser fallback.
installWebAlert()

// Keep the native splash (a plain image, no custom fonts involved) on
// screen until the brand fonts have actually finished loading — without
// this, Expo auto-hides it as soon as the first JS frame paints, which can
// land before useFonts() below resolves. That gap used to be covered by a
// live <UBPLogo> here, but UBPLogo hardcodes fontFamily: 'DMSerifDisplay...'
// unconditionally, and text set to a fontFamily that hasn't registered yet
// renders in the platform's fallback font — a real, if brief, flash of the
// wrong typeface. LoadingScreen (image + gradient only, no Text) closes
// that gap: there is no code path left where the wordmark can paint before
// its font is ready.
SplashScreen.preventAutoHideAsync().catch(() => {})

// ── Web font-readiness: the *actual* root cause of the "still happening on
// every load" flash ──────────────────────────────────────────────────────
//
// `useFonts()` resolving `true` was assumed to mean every requested face is
// genuinely paintable, and the previous fix (two rAF ticks below) only
// hardened against a native cold-start registration lag on that
// assumption. That assumption is false on web. expo-font's browser loader
// (node_modules/expo-font/build/ExpoFontLoader.web.js) injects the
// @font-face rule, then tries to *confirm* the face has actually finished
// downloading/rasterizing with the `fontfaceobserver` polyfill — but only
// after checking `isFontLoadingListenerSupported()`, which is hardcoded to
// return `false` for Safari, iOS and Edge ("WebKit is broken", per that
// file's own comment). On every one of those browsers `loadAsync()` skips
// the observer entirely and returns an already-resolved `Promise.resolve()`
// — so `fontsLoaded` flips `true` the instant the stylesheet is injected,
// not once the font is actually ready to paint. That gap exists on *every*
// load (it isn't a caching thing, so reloading doesn't fix it), which
// matches the reported symptom exactly, and it's untouched by the rAF
// hardening below, which only ever waits on `fontsLoaded` itself.
//
// `document.fonts.ready` is the browser's own primitive for "every
// requested face has settled (loaded or failed)" — unlike the vendored
// polyfill it isn't disabled per-browser, so gating on it (web only) closes
// the real gap. `document.fonts.load(...)` is also called explicitly per
// face first: `ready` only reflects faces the page has actually requested
// a load for, and relying solely on the CSS rule being present doesn't
// guarantee a fetch was ever kicked off before `ready` resolves trivially.
const WEB_FONT_SPECS = [
  '400 16px DMSerifDisplay_400Regular',
  'italic 400 16px DMSerifDisplay_400Regular_Italic',
  '400 16px DMSans_400Regular',
  '500 16px DMSans_500Medium',
  '600 16px DMSans_600SemiBold',
  '700 16px DMSans_700Bold',
]

function useWebFontsSettled(active) {
  const [settled, setSettled] = useState(Platform.OS !== 'web')
  useEffect(() => {
    if (Platform.OS !== 'web' || !active || settled) return
    let cancelled = false
    const fontsApi = typeof document !== 'undefined' ? document.fonts : null
    if (!fontsApi?.ready) { setSettled(true); return }
    Promise.all([...WEB_FONT_SPECS.map(spec => fontsApi.load(spec).catch(() => {})), fontsApi.ready])
      .catch(() => {})
      .finally(() => { if (!cancelled) setSettled(true) })
    // Safety net — never block app open forever if a browser's Font Loading
    // API misbehaves; worst case we're back to the old (racy) behaviour.
    const timeout = setTimeout(() => { if (!cancelled) setSettled(true) }, 3000)
    return () => { cancelled = true; clearTimeout(timeout) }
  }, [active, settled])
  return settled
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    DMSerifDisplay_400Regular,
    DMSerifDisplay_400Regular_Italic,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    CrimsonPro_600SemiBold,
    CrimsonPro_700Bold,
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
  })

  // Remote switches (public.app_flags) start loading straight away, so the
  // Foundation switch is known before the first screen needs it.
  useEffect(() => { refreshAppFlags() }, [])

  // The partner and coach roster the team manages in the portal. The last good
  // answer is read from the device first, then a fresh one is fetched, and it is
  // refreshed when the app returns to the foreground (at most every 10 minutes).
  useEffect(() => startRoster(), [])

  const fontsReady = fontsLoaded || fontError
  const webFontsSettled = useWebFontsSettled(fontsReady)

  // On native, `fontsReady` is the reliable native-module signal (it only
  // resolves once the face is genuinely registered with the OS), so two rAF
  // ticks after it flips is still a reasonable, cheap safety margin for the
  // very first native paint. On web, `webFontsSettled` is now the gate that
  // actually matters (see above) — `fontsReady` alone is not trustworthy
  // there on Safari/iOS/Edge.
  const [appReady, setAppReady] = useState(false)
  useEffect(() => {
    if (!fontsReady || !webFontsSettled) return
    let raf2
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setAppReady(true))
    })
    return () => {
      cancelAnimationFrame(raf1)
      if (raf2) cancelAnimationFrame(raf2)
    }
  }, [fontsReady, webFontsSettled])

  // The intro (LoadingScreen) holds the first screen until it has finished, never more than
  // 3 seconds. The phone's own splash is hidden as soon as the intro's first frame is on
  // screen, because that frame is the same picture.
  const [introDone, setIntroDone] = useState(false)
  const hideNativeSplash = useCallback(() => { SplashScreen.hideAsync().catch(() => {}) }, [])
  useEffect(() => {
    if (appReady) hideNativeSplash()
  }, [appReady, hideNativeSplash])
  useEffect(() => {
    // Safety: if the intro never reports back, move on after 3.5 seconds.
    const id = setTimeout(() => setIntroDone(true), 3500)
    return () => clearTimeout(id)
  }, [])

  if (!appReady || !introDone) {
    return <LoadingScreen onShown={hideNativeSplash} onDone={() => setIntroDone(true)} />
  }

  return (
    // Required root for react-native-gesture-handler's Gesture API (used by
    // Quick Access's drag-to-reorder grid) — without it, gesture recognition
    // isn't reliably attached to the view tree, especially on Android.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {/* Outside ErrorBoundary's reset key — the person's System/Light/Dark
            choice should survive an auth error being reset, same as it
            survives any other in-app navigation. */}
        <ThemeProvider>
          <ErrorBoundary>
            {resetKey => (
              <AuthProvider key={resetKey}>
                <AppChrome />
              </AuthProvider>
            )}
          </ErrorBoundary>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

// Reads the resolved theme to pick the status bar's icon style and background
// — needs to be a child of ThemeProvider (useTheme()) rather than inline in
// App(), which renders above that provider.
function AppChrome() {
  const { colors, isDark } = useTheme()
  // Give the navigator our own page colours, so a screen change never shows the stock white or grey
  // behind it (that was a white flash in dark mode).
  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme
    return { ...base, colors: { ...base.colors, background: colors.background, card: colors.background, border: colors.border, text: colors.textPrimary } }
  }, [isDark, colors])
  if (CardGallery && isGalleryPath()) {
    return <ReportProvider><CardGallery /></ReportProvider>
  }
  return (
    <ReportProvider>
      {/* chromeBg is a dark navy (light mode) / near-black (dark mode) in
          both palettes, so light status bar icons are correct either way. */}
      <StatusBar style="light" backgroundColor={colors.chromeBg} />
      <NavigationContainer ref={navigationRef} linking={linking} fallback={null} theme={navTheme}>
        <RootNavigator />
      </NavigationContainer>
      <ChoiceSheetHost />
      <OfflineBanner />
      <UpdateBanner />
    </ReportProvider>
  )
}
