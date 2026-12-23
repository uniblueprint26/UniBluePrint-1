/**
 * PricingScreen — in-app mirror of the website's pricing page (Free, Pro monthly and Pro yearly,
 * same feature lists and badge placement as src/pages/PricingPage.jsx),
 * reachable from Profile → Explore.
 *
 * "Get Pro, monthly" / "Get Pro, yearly" open uniblueprint.ie/pricing in the device's
 * default browser — a confirmed decision, not an in-app WebView, matching
 * how every other money/legal destination in this app already links out
 * (see constants/site.js). The user's real current plan (read from
 * `subscription` on AuthContext, backed by the `subscriptions` table) gets
 * a highlighted border and its button swapped for a "Current Plan" pill
 * instead of a duplicate purchase button.
 *
 * iOS only (App Store 3.1.1, D1): no purchase buttons, prices or upgrade
 * copy render for a plan the user doesn't already have — just plan status
 * and a neutral pointer to uniblueprint.ie. Web and Android are unchanged.
 *
 * There is no reachable Sign-Up screen from inside the authenticated app —
 * SignUp lives in the separate, mutually-exclusive AuthStack RootNavigator
 * renders only while signed out (see navigation/index.jsx). Anyone who can
 * open this screen already has an account, so the Free card's CTA reflects
 * that instead of a dead link to a screen that isn't mounted.
 */
import { useRef, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions, Linking, Animated } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Check, CheckCircle } from 'lucide-react-native'
import ScreenHeader from '../components/ui/ScreenHeader'
import { fonts, spacing, radius, shadows } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { useLightBackgroundStatusBar } from '../hooks/useStatusBarStyle'
import { useAuth } from '../context/AuthContext'
import { useSafeGoBack } from '../hooks/useSafeGoBack'
import { WEBSITE_LINKS } from '../constants/site'
import { NATIVE_NEUTRAL_BILLING } from '../constants/platformPolicy'
import { useFoundationEnabled, useProFree, useProCheckout } from '../hooks/useAppFlags'
import ProFreeNotice from '../components/ui/ProFreeNotice'

const SCREEN_W = Dimensions.get('window').width || Dimensions.get('screen').width || 390
const CARD_W = Math.min(320, SCREEN_W - 64)
const CARD_GAP = 14

// iOS and Android: no purchase CTAs, prices or upgrade steering in the app
// (App Store 3.1.1, Google Play Billing), plan status only. Web is unchanged.
// IS_IOS keeps its old name here but now means "neutral billing".
const IS_IOS = NATIVE_NEUTRAL_BILLING

const FREE_FEATURES = [
  'Foundation Blueprint (pay-per-service)',
  'Campus Connect (all boards)',
  'Course Connect (all boards)',
  'Mental Health and Wellbeing resources',
  'Basic profile and account',
  'View Lifestyle Blueprint deals',
]

const PRO_FEATURES = [
  'Everything in Free',
  'Discount + priority queue on Foundation services',
  'Elevation Blueprint (all services)',
  'Lifestyle Blueprint deals access',
  'Priority Handler and Coach assignment',
  'Discount on service bundles',
]

function FeatureRow({ text, dim }) {
  const { colors } = useTheme()
  const styles = getStyles(colors)
  return (
    <View style={styles.featureRow}>
      <Check size={15} color={dim ? 'rgba(245,240,232,0.55)' : colors.success} style={{ marginTop: 2, flexShrink: 0 }} />
      <Text style={[styles.featureText, dim && { color: 'rgba(245,240,232,0.8)' }]}>{text}</Text>
    </View>
  )
}

function CurrentPlanPill({ light }) {
  const { colors } = useTheme()
  const styles = getStyles(colors)
  return (
    <View style={[styles.currentPill, light && { backgroundColor: 'rgba(245,240,232,0.15)' }]}>
      <CheckCircle size={14} color={light ? colors.chromeFg : colors.textPrimary} />
      <Text style={[styles.currentPillText, light && { color: colors.chromeFg }]}>Your Current Plan</Text>
    </View>
  )
}

export default function PricingScreen({ navigation }) {
  const { colors } = useTheme()
  const styles = getStyles(colors)
  // Cream hero under the status bar — the global light icons are invisible
  // here without this (L3).
  useLightBackgroundStatusBar()
  const insets = useSafeAreaInsets()
  const safeGoBack = useSafeGoBack(navigation)
  const { subscription } = useAuth()
  // Foundation lines are left out while Foundation is closed, and always on iOS and
  // Android, where they would describe a paid service (pay per service, a discount).
  const { enabled: foundationOpen } = useFoundationEnabled()
  const noFoundation = f => (foundationOpen && !IS_IOS) || !/Foundation/.test(f)
  const freeFeatures = FREE_FEATURES.filter(noFoundation)
  const proFeatures = PRO_FEATURES.filter(noFoundation)
  const scrollRef = useRef(null)
  const scrollX = useRef(new Animated.Value(0)).current
  const [pageIndex, setPageIndex] = useState(0)

  const isActiveSub = !!subscription && subscription.status === 'active' && (
    !subscription.current_period_end || new Date(subscription.current_period_end) > new Date()
  )
  // While Pro is free for everyone, an account with no paid plan is on Pro.
  const { active: proFreeActive, labelShort: freeUntilShort } = useProFree()
  // Web only. Until checkout opens the buttons say when it does. iPhone and Android never show a button.
  const checkout = useProCheckout()
  const currentPlan = !isActiveSub ? (proFreeActive ? 'pro' : 'free') : subscription.tier === 'pro_annual' ? 'yearly' : 'pro'

  function openWebsitePricing() {
    Linking.openURL(WEBSITE_LINKS.pricing)
  }

  function jumpTo(i) {
    scrollRef.current?.scrollTo({ x: i * (CARD_W + CARD_GAP), animated: true })
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader
        variant="navy"
        onBack={safeGoBack}
        eyebrow="TRANSPARENT PRICING"
        title="Simple. Honest. No surprises."
        subtitle={IS_IOS ? 'Free to join. See what each plan includes below.' : "Free to join. Upgrade only when you're ready."}
        style={styles.heroBlock}
        titleStyle={styles.heroTitle}
      />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }} showsVerticalScrollIndicator={false}>
        <ProFreeNotice style={{ marginHorizontal: spacing.md, marginTop: spacing.lg }} />
        <Animated.ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={CARD_W + CARD_GAP}
          snapToAlignment="start"
          contentContainerStyle={{ paddingHorizontal: spacing.md, paddingTop: spacing.lg, gap: CARD_GAP }}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false, listener: e => setPageIndex(Math.round(e.nativeEvent.contentOffset.x / (CARD_W + CARD_GAP))) },
          )}
          scrollEventThrottle={16}
        >
          {/* Free */}
          <View style={[styles.card, { width: CARD_W }, currentPlan === 'free' && styles.cardHighlightNavy]}>
            <Text style={styles.planName}>Free</Text>
            {!IS_IOS && (
              <View style={styles.priceRow}>
                <Text style={styles.priceBig}>€0</Text>
                <Text style={styles.priceSub}>forever</Text>
              </View>
            )}
            <Text style={styles.priceNote}>No credit card required</Text>

            <View style={{ marginTop: 20, gap: 10, flex: 1 }}>
              {freeFeatures.map(f => <FeatureRow key={f} text={f} />)}
            </View>

            {currentPlan === 'free' ? (
              <CurrentPlanPill />
            ) : (
              <View style={styles.includedNote}>
                <Text style={styles.includedNoteText}>Included with every plan</Text>
              </View>
            )}
          </View>

          {/* Pro (monthly) */}
          <View style={[styles.card, { width: CARD_W }, styles.cardAccentBorder, currentPlan === 'pro' && styles.cardHighlightNavy]}>
            {!IS_IOS && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Most Popular</Text>
              </View>
            )}
            <Text style={styles.planName}>Pro, monthly</Text>
            {!IS_IOS && (
              <>
                <View style={styles.priceRow}>
                  <Text style={styles.priceBig}>€6.99</Text>
                  <Text style={styles.priceSub}>/month</Text>
                </View>
                <Text style={styles.priceNote}>Cancel any time</Text>
              </>
            )}

            <View style={{ marginTop: 20, gap: 10, flex: 1 }}>
              {proFeatures.map(f => <FeatureRow key={f} text={f} />)}
            </View>

            {currentPlan === 'pro' ? (
              <CurrentPlanPill />
            ) : IS_IOS ? null : (
              <TouchableOpacity
                style={[styles.ctaBtn, !checkout.open && styles.ctaOff]}
                activeOpacity={0.8}
                disabled={!checkout.open}
                accessibilityRole="button"
                accessibilityState={{ disabled: !checkout.open }}
                onPress={openWebsitePricing}
              >
                <Text style={styles.ctaBtnText}>{checkout.open ? 'Get Pro, monthly' : `Opens ${checkout.label}`}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Pro, yearly */}
          <View style={[styles.card, styles.cardNavy, { width: CARD_W }, currentPlan === 'yearly' && styles.cardHighlightLight]}>
            {!IS_IOS && (
              <View style={styles.badgeLight}>
                <Text style={styles.badgeLightText}>Best Value</Text>
              </View>
            )}
            <Text style={styles.planNameLight}>Pro, yearly</Text>
            {!IS_IOS && (
              <>
                <View style={styles.priceRow}>
                  <Text style={styles.priceBigLight}>€49.99</Text>
                  <Text style={styles.priceSubLight}>/year</Text>
                </View>
                <Text style={styles.priceNoteLight}>Less than €1 a week</Text>
              </>
            )}

            <View style={{ marginTop: 20, gap: 10, flex: 1 }}>
              {proFeatures.map(f => <FeatureRow key={f} text={f} dim />)}
            </View>

            {currentPlan === 'yearly' ? (
              <CurrentPlanPill light />
            ) : IS_IOS ? null : (
              <TouchableOpacity
                style={[styles.ctaBtnLight, !checkout.open && styles.ctaOff]}
                activeOpacity={0.8}
                disabled={!checkout.open}
                accessibilityRole="button"
                accessibilityState={{ disabled: !checkout.open }}
                onPress={openWebsitePricing}
              >
                <Text style={styles.ctaBtnLightText}>{checkout.open ? 'Get Pro, yearly' : `Opens ${checkout.label}`}</Text>
              </TouchableOpacity>
            )}
          </View>
        </Animated.ScrollView>

        {/* Page dots */}
        <View style={styles.dotsRow}>
          {[0, 1, 2].map(i => (
            <TouchableOpacity
              key={i}
              onPress={() => jumpTo(i)}
              hitSlop={{ top: 18, bottom: 18, left: 14, right: 14 }}
              accessibilityRole="button"
              accessibilityLabel={`Show ${['Free', 'Pro, monthly', 'Pro, yearly'][i]} plan`}
              accessibilityState={{ selected: pageIndex === i }}
            >
              <View style={[styles.dot, pageIndex === i && styles.dotActive]} />
            </TouchableOpacity>
          ))}
        </View>

        {/* iOS and Android: no steering to the website, so no footnote (store payment rules). */}
        {!IS_IOS && (
          <Text style={styles.footNote}>
            {proFreeActive ? `Pro is free until ${freeUntilShort}. Then it is 6.99 euro a month or 49.99 euro a year. All services are half price during the free trial. ` : ''}UniBlueprint is not currently VAT-registered, so VAT is not charged. Pro is bought on uniblueprint.ie.
          </Text>
        )}
      </ScrollView>
    </View>
  )
}

function getStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },

  heroBlock: { backgroundColor: colors.chromeBg, paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
  heroTitle: { fontFamily: fonts.serif, fontSize: 28, color: colors.chromeFg, marginTop: 6, lineHeight: 34 },

  card: {
    backgroundColor: colors.surface, borderRadius: radius.card,
    borderWidth: 2, borderColor: colors.border,
    padding: 22, ...shadows.card,
  },
  cardAccentBorder: { borderColor: colors.accentBg },
  cardNavy: { backgroundColor: colors.chromeBg, borderColor: colors.chromeBg },
  cardHighlightNavy: { borderColor: colors.accentBg, borderWidth: 1.5 },
  cardHighlightLight: { borderColor: colors.chromeFg, borderWidth: 1.5 },

  badge: {
    position: 'absolute', top: -12, alignSelf: 'center',
    backgroundColor: colors.accentBg, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 5,
  },
  badgeText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.accentFg },
  badgeLight: {
    position: 'absolute', top: -12, alignSelf: 'center',
    backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 5,
  },
  badgeLightText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.textPrimary },

  planName: { fontFamily: fonts.serif, fontSize: 22, color: colors.textPrimary, marginTop: 6 },
  planNameLight: { fontFamily: fonts.serif, fontSize: 22, color: colors.chromeFg, marginTop: 6 },

  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 5, marginTop: 14 },
  priceBig: { fontFamily: fonts.sansBold, fontSize: 36, color: colors.textPrimary },
  priceBigLight: { fontFamily: fonts.sansBold, fontSize: 36, color: colors.chromeFg },
  priceSub: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted },
  priceSubLight: { fontFamily: fonts.sans, fontSize: 13, color: 'rgba(245,240,232,0.6)' },
  priceNote: { fontFamily: fonts.sans, fontSize: 11.5, color: colors.light, marginTop: 4 },
  priceNoteLight: { fontFamily: fonts.sans, fontSize: 11.5, color: 'rgba(245,240,232,0.55)', marginTop: 4 },

  featureRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  featureText: { fontFamily: fonts.sans, fontSize: 13.5, color: colors.textPrimary, flex: 1, lineHeight: 19 },

  ctaBtn: { backgroundColor: colors.accentBg, borderRadius: radius.button, height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  ctaOff: { opacity: 0.55 },
  ctaBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: colors.accentFg },
  ctaBtnLight: { backgroundColor: colors.surfaceAlt, borderRadius: radius.button, height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  ctaBtnLightText: { fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: colors.textPrimary },

  includedNote: { marginTop: 22, paddingVertical: 13, alignItems: 'center', borderRadius: radius.button, backgroundColor: colors.surfaceAlt },
  includedNoteText: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.muted },

  currentPill: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    marginTop: 22, paddingVertical: 13, borderRadius: radius.button, backgroundColor: 'rgba(30,58,95,0.08)',
  },
  currentPillText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },

  iosManageNote: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.muted, textAlign: 'center', marginTop: 22 },
  iosManageNoteLight: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: 'rgba(245,240,232,0.7)', textAlign: 'center', marginTop: 22 },

  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 7, marginTop: spacing.lg },
  dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: 'rgba(30,58,95,0.2)' },
  dotActive: { backgroundColor: colors.accentBg, width: 20 },

  footNote: { fontFamily: fonts.sans, fontSize: 11.5, color: colors.light, textAlign: 'center', marginTop: spacing.lg, marginHorizontal: spacing.lg, lineHeight: 17 },
  })
}
