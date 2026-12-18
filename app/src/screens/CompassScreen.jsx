/**
 * CompassScreen, in-app landing page for the CourseCompass integration.
 *
 * CourseCompass is an independent product by Stephen McKeon, integrated in
 * partnership with UniBlueprint. This screen frames each tool before handing
 * off to the external site via Linking.openURL, matching the existing external
 * link behaviour used throughout the app.
 *
 * Tool list and copy sourced from coursecompass.ie, verify URLs before each
 * release in case paths change.
 */

import { Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ChevronRight, Search, Star } from 'lucide-react-native'
import PartnerBrandedHeader from '../components/partners/PartnerBrandedHeader'
import { COURSE_COMPASS } from '../constants/partnerBrands'
import { fonts, spacing } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { useSafeGoBack } from '../hooks/useSafeGoBack'
import { BUNDLE, BUNDLE_TWO, FREE_TOOLS, IS_IOS, TOOLS } from '../components/compass/compassScreenData'
import { FreeToolRow, ToolCard } from '../components/compass/compassScreenParts'
import { compassScreenS } from '../components/compass/compassScreenStyles'

export default function CompassScreen({ navigation, route }) {
  const { colors } = useTheme()
  const s = compassScreenS(colors)
  const insets = useSafeAreaInsets()
  const safeGoBack = useSafeGoBack(navigation)

  return (
    <View style={s.screen}>

      {/* ── Scrollable content ──
          The navy hero block below is the FIRST CHILD of the ScrollView, not
          a fixed sibling above it, same pattern as Campus Connect and
          Lifestyle, the two screens in this family that never showed the
          native sticky-header bug. Root cause (confirmed by structural
          comparison across every affected/unaffected screen): a fixed
          sibling View above a flex:1 ScrollView, where that sibling's own
          height depends on wrapped multi-line Text (heroSub/attrText here),
          needs a real Yoga/Fabric text-measurement pass before its height
          is known. On a genuine cold start under the New Architecture that
          pass can resolve after the ScrollView sibling has already
          committed its frame sized against the header's stale/interim
          height, so content renders under or over the header —
          self-correcting on any later layout pass (background/foreground),
          matching the previously reported symptom exactly. This screen was
          believed already "fixed" in an earlier pass because its
          ScrollView already had `style={{flex:1}}`, but that only ever
          addressed the ScrollView side, never the actual unreliable
          element: the header sibling's height. Making the header scroll
          with the page removes the fixed-sibling/flex-sizing relationship
          entirely, so there is nothing left to race. */}
      <ScrollView
        style={s.scrollView}
        contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 48 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Integrated header + hero — branded as CourseCompass's own
            space (navy/sky/orange, Crimson Pro + Outfit), not UniBlueprint's
            navy/cream, since it's their product we're handing off to. See
            constants/partnerBrands.js, same reusable pattern queued for the
            next partner integration ("Priority"). ── */}
        <PartnerBrandedHeader
          brand={COURSE_COMPASS}
          onBack={safeGoBack}
          backLabel="Home"
          eyebrow="COURSE COMPASS"
          title="Find Your Ideal Path"
          sub="AI-powered course and career matching for every young person in Ireland. Match to CAO courses, PLCs, and apprenticeships based on who you are, not just your predicted points."
          insetTop={insets.top}
        />

        <View style={s.content}>

          {/* Opened from Explore, Study, Course swap: point at the free first step. */}
          {route?.params?.from === 'course-swap' && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => Linking.openURL('https://coursecompass.ie/courses')}
              accessibilityRole="link"
              accessibilityLabel="From Course swap. Start with CAO Course Search, it is free"
              style={{ borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 16, marginBottom: 20 }}
            >
              <Text style={{ fontFamily: COURSE_COMPASS.fonts.bodySemiBold, fontSize: 11, letterSpacing: 1.2, color: colors.textSecondary }}>FROM COURSE SWAP</Text>
              <Text style={{ fontFamily: COURSE_COMPASS.fonts.headingBold, fontSize: 20, lineHeight: 26, color: colors.textPrimary, marginTop: 6 }}>Start here: CAO Course Search</Text>
              <Text style={{ fontFamily: COURSE_COMPASS.fonts.body, fontSize: 14, lineHeight: 21, color: colors.textSecondary, marginTop: 4 }}>
                Free. Look through every CAO listed course before you decide on a change.
              </Text>
            </TouchableOpacity>
          )}

          {/* ── Featured bundles ── */}
          {/* iOS: no purchase CTAs or prices in the app — hide the bundles
              section entirely (D1). */}
          {!IS_IOS && (
            <>
              <View style={s.toolsHeader}>
                <Text style={s.toolsEyebrow}>BUNDLES</Text>
                <Text style={s.toolsTitle}>Save by bundling</Text>
              </View>

              <View style={{ gap: 14, marginBottom: spacing.sm }}>
                {[BUNDLE, BUNDLE_TWO].map(bundle => (
                  <TouchableOpacity accessibilityRole="button"
                    key={bundle.name}
                    activeOpacity={0.88}
                    style={s.bundleCard}
                    onPress={() => Linking.openURL(bundle.url)}
                  >
                    <View style={s.bundleTop}>
                      <View style={s.bundleIconBox}>
                        <Star size={18} color={colors.textPrimary} strokeWidth={2} />
                      </View>
                      <View style={s.bundlePricePill}>
                        <Text style={s.bundlePriceText}>{bundle.price}</Text>
                      </View>
                    </View>

                    <Text style={s.bundleName}>{bundle.name}</Text>
                    <Text style={s.bundleIncludes}>{bundle.includes}</Text>

                    <View style={s.bundleCta}>
                      <Text style={s.bundleCtaText}>Get the Bundle</Text>
                      <ChevronRight size={14} color={colors.accentFg} />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity accessibilityRole="button"
                activeOpacity={0.7}
                style={s.sampleLink}
                onPress={() => Linking.openURL('https://coursecompass.ie/sample-results/overview')}
              >
                <Text style={s.sampleLinkText}>See a real sample result before you buy</Text>
                <ChevronRight size={13} color={colors.textPrimary} />
              </TouchableOpacity>
            </>
          )}

          {/* ── Individual tools ── */}
          {/* iOS and Android: these assessments are bought on coursecompass.ie, so the
              app does not link to them (store payment rules). The free tools below stay. */}
          {!IS_IOS && (
            <>
              <View style={[s.toolsHeader, { marginTop: spacing.xl }]}>
                <Text style={s.toolsEyebrow}>ALL TOOLS</Text>
                <Text style={s.toolsTitle}>{TOOLS.length} tools, one platform</Text>
                <Text style={s.freeIntro}>
                  Each is a short assessment or builder on CourseCompass. Tap one to open it in your browser and get started.
                </Text>
              </View>

              <View style={{ gap: 16 }}>
                {TOOLS.map(tool => <ToolCard key={tool.key} tool={tool} />)}
              </View>
            </>
          )}

          {/* ── Free tools ── */}
          <View style={[s.toolsHeader, { marginTop: spacing.xl }]}>
            <Text style={s.toolsEyebrow}>FREE TOOLS</Text>
            <Text style={s.toolsTitle}>{IS_IOS ? 'Free to use' : 'No purchase needed'}</Text>
            <Text style={s.freeIntro}>
              {IS_IOS ? 'A handful of CourseCompass tools are free to use right now, no account required.' : 'A handful of CourseCompass tools are free to use right now, no account or payment required.'}
            </Text>
          </View>

          <View style={s.freeCard}>
            {FREE_TOOLS.map((tool, i) => (
              <View key={tool.key}>
                <FreeToolRow tool={tool} />
                {i < FREE_TOOLS.length - 1 && <View style={s.freeDivider} />}
              </View>
            ))}
          </View>

          {/* ── Footer note ── */}
          <View style={s.footerNote}>
            <Text style={s.footerNoteText}>
              {IS_IOS ? 'Tool availability is set by CourseCompass.' : 'Pricing and tool availability set by CourseCompass.'} All tools open on coursecompass.ie in your device browser.
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            style={s.sampleLink}
            onPress={() => navigation?.navigate('ParentInfo')}
            accessibilityRole="link"
          >
            <Text style={s.sampleLinkText}>Parent or guardian? Read the For parents page</Text>
            <ChevronRight size={13} color={colors.textPrimary} />
          </TouchableOpacity>

        </View>
      </ScrollView>
    </View>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

