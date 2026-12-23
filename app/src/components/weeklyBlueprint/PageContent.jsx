import * as Clipboard from 'expo-clipboard'
import { Component, useMemo, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Linking, Image as RNImage } from 'react-native'
import Image from '../ui/Img'
import { LinearGradient } from 'expo-linear-gradient'
import { Plus, ChevronRight, Megaphone, Crown, Wallet, Award, Clock, BookOpen, GraduationCap, ShoppingBag } from 'lucide-react-native'
import UBPLogo from '../ui/UBPLogo'
import PartnerContactModal from '../ads/PartnerContactModal'
import { useTheme, ThemeContext } from '../../context/ThemeContext'
import { paperColors, paperOf } from '../../lib/weekly/paper'
import { sectionColour } from '../../lib/weekly/sections'
import { WEBSITE_LINKS, SUPPORT_EMAIL } from '../../constants/site'
import { NATIVE_NEUTRAL_BILLING } from '../../constants/platformPolicy'
import { getPosts, calcReadTime, formatDate } from '../../data/blogPosts'
import { CATEGORY } from '../../data/adBoardAds'
import { WrappedPage, WrappedCover } from '../wrapped/WrappedPages'
import CoverPage from './CoverPage'
import BlocksPage from './BlocksPage'
import { isHex } from '../../lib/weekly/text'
import { shade, parsePipe, FOUNDATION_TOPICS, pageTitleOf } from './weeklyData'
import { fonts } from '../../constants/theme'
import { cleanStandardContent } from '../../lib/weekly/standard'
import { weeklyStyles } from './weeklyStyles'

export function EmptyNote({ children }) {
  const { colors } = useTheme()
  const styles = weeklyStyles(colors)
  return <Text style={styles.emptyNote}>{children}</Text>
}

// One page that fails to draw leaves a blank page and nothing else. A bad row of data, a missing
// field or a page kind this build does not know must never take the whole magazine down.
class PageSafety extends Component {
  constructor(props) { super(props); this.state = { failed: false } }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) {
    if (typeof __DEV__ !== 'undefined' && __DEV__) console.warn('Weekly Blueprint page failed to draw', error)
  }
  render() {
    if (this.state.failed) return <View style={{ flex: 1 }} />
    return this.props.children
  }
}

// The printed look of a magazine page: a running head (title and issue) with a hairline under it, and a
// folio at the foot (page number left, section right), as in the approved mockup. Covers are left bare.
const BARE = { cover: 1, 'cover-v2': 1, 'wrapped-cover': 1, contents: 1 }

function sectionOf(page) {
  if (page.type === 'wrapped') {
    const sec = page.section
    return (sec && (sec.title || sec.name || sec.label)) || ''
  }
  if (page.type === 'blocks') {
    const p = page.page || {}
    return p.section || p.kicker || ''
  }
  return ''
}

function PageChrome({ page, index, issue, sec, children }) {
  const { colors, isDark } = useTheme()
  const secColour = sec ? sectionColour(sec.no, isDark) : colors.textPrimary
  const n = issue && issue.issue_number != null ? (issue.issue_number === 0 ? 'Preview' : `Issue ${String(issue.issue_number).padStart(3, '0')}`) : ''
  const label = { fontFamily: fonts.sansSemiBold, fontSize: 9, letterSpacing: 1.6, color: colors.muted, textTransform: 'uppercase' }
  const section = String(sectionOf(page) || pageTitleOf(page) || '').slice(0, 28)
  return (
    <View style={{ flex: 1 }}>
      {sec && sec.first ? (
        // The first page of a section opens with the section number and name, in the section colour.
        <View style={{ paddingHorizontal: 24, paddingTop: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
            <Text style={{ fontFamily: fonts.serif, fontSize: 46, lineHeight: 48, color: secColour }} maxFontSizeMultiplier={1.1}>{String(sec.no).padStart(2, '0')}</Text>
            <View style={{ flex: 1, paddingBottom: 5 }}>
              <Text numberOfLines={1} style={{ fontFamily: fonts.serif, fontSize: 19, letterSpacing: 2.2, color: colors.textPrimary, textTransform: 'uppercase' }} maxFontSizeMultiplier={1.1}>{sec.title}</Text>
              <Text style={[label, { marginTop: 2 }]}>Section {sec.no} of {sec.total}</Text>
            </View>
          </View>
          <View style={{ height: 2, backgroundColor: secColour, marginTop: 8 }} />
        </View>
      ) : index === 1 ? (
        // The first inside page opens with the masthead, as on the front page of the mockup.
        <View style={{ paddingHorizontal: 24, paddingTop: 14 }}>
          <Text style={{ fontFamily: fonts.serif, fontSize: 21, letterSpacing: 3, color: colors.textPrimary, textAlign: 'center', textTransform: 'uppercase' }} maxFontSizeMultiplier={1.1}>The Weekly Blueprint</Text>
          <Text style={[label, { textAlign: 'center', marginTop: 5, marginBottom: 8 }]} numberOfLines={1}>
            {[n, issue && issue.theme, 'Free', 'From UBP'].filter(Boolean).join(' · ')}
          </Text>
          <View style={{ height: 1, backgroundColor: colors.textPrimary }} />
          <View style={{ height: 1, backgroundColor: colors.textPrimary, marginTop: 2 }} />
        </View>
      ) : (
        <View style={{ paddingHorizontal: 24, paddingTop: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 7, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Text style={label}>The Weekly Blueprint</Text>
            {n ? <Text style={label}>{n}</Text> : null}
          </View>
        </View>
      )}
      <View style={{ flex: 1 }}>{children}</View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 24, paddingRight: 38, paddingTop: 6, paddingBottom: 12 }}>
        <Text style={label}>{index + 1}</Text>
        <Text style={label} numberOfLines={1}>{section}</Text>
      </View>
    </View>
  )
}

// Everything inside the book sits on the same paper. Pages read their colours from the theme, so the
// paper is laid over the theme for the page's subtree. Covers keep their own artwork.
function Paper({ children }) {
  const theme = useTheme()
  const value = useMemo(() => ({ ...theme, colors: paperColors(theme.colors, theme.isDark) }), [theme])
  return (
    <ThemeContext.Provider value={value}>
      <View style={{ flex: 1, backgroundColor: paperOf(theme.isDark).bg }}>{children}</View>
    </ThemeContext.Provider>
  )
}

export default function PageContent(props) {
  if (!props || !props.page || typeof props.page !== 'object') return null
  const type = props.page.type
  const bare = BARE[type]
  const issue = props.data && props.data.issue ? props.data.issue : null
  // The wrapping view is what "Share this page as a picture" captures.
  const inner = (
    <PageSafety key={props.page.id || type}>
      <PageContentInner {...props} />
    </PageSafety>
  )
  const cover = type === 'cover' || type === 'cover-v2' || type === 'wrapped-cover'
  return (
    <View ref={props.shotRef} collapsable={false} style={{ flex: 1 }}>
      {cover ? inner : (
        <Paper>
          {bare ? inner : <PageChrome page={props.page} index={props.index || 0} issue={issue} sec={props.page.sec || null}>{inner}</PageChrome>}
        </Paper>
      )}
    </View>
  )
}

const NO_LIST = []

function PageContentInner({ page, navigation, onJump, onOpenPost, data, isPro, index = 0, total = 1 }) {
  const { colors } = useTheme()
  const styles = weeklyStyles(colors)
  const d = data && typeof data === 'object' ? data : {}
  const issue = d.issue || null
  // Every editorial row gets a safe shape here, so a bad row of data cannot crash a page.
  const content = useMemo(() => cleanStandardContent(d.content), [d.content])
  const deals = Array.isArray(d.deals) ? d.deals : NO_LIST
  const coaches = Array.isArray(d.coaches) ? d.coaches : NO_LIST
  const foundationTopics = Array.isArray(d.foundationTopics) ? d.foundationTopics : NO_LIST
  const lifestylePartners = Array.isArray(d.lifestylePartners) ? d.lifestylePartners : NO_LIST
  const marketplaceAds = Array.isArray(d.marketplaceAds) ? d.marketplaceAds : NO_LIST
  const curatedAds = Array.isArray(d.curatedAds) ? d.curatedAds : NO_LIST
  const liveBoardAds = Array.isArray(d.liveBoardAds) ? d.liveBoardAds : NO_LIST
  const accent = isHex(d.accent) ? d.accent : '#1E3A5F'
  data = d
  const issueLabel = issue && issue.issue_number != null ? (issue.issue_number === 0 ? 'PREVIEW' : `ISSUE ${String(issue.issue_number).padStart(3, '0')}`) : 'THIS WEEK'
  const theme = typeof issue?.theme === 'string' ? issue.theme : ''
  // Ad Board page only: same branded contact card as AdBoardScreen.jsx,
  // reading real contact info from the backend (see PartnerContactModal /
  // hooks/usePartnerContact.js) instead of the old Alert.alert() fallback
  // that used to read ad.contact straight off CURATED_ADS.
  const [contactAd, setContactAd] = useState(null)

  switch (page.type) {

    case 'cover':
      return (
        <TouchableOpacity activeOpacity={0.96} style={{ flex: 1 }} onPress={() => onJump(1)} accessibilityRole="button" accessibilityLabel="Open the issue">
          <LinearGradient colors={['#0F2240', '#1B3659', '#26486F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.pageInner, styles.coverPage]}>
            <View style={styles.coverSpineBand} pointerEvents="none">
              {[0, 1, 2].map(i => <View key={i} style={styles.coverStitch} />)}
            </View>
            <View style={styles.coverFrame} pointerEvents="none" />
            <View style={styles.coverBadge}><Text style={styles.coverBadgeText}>{issueLabel}</Text></View>
            <View style={{ flex: 1 }} />
            <UBPLogo height={30} color="#F5F0E8" />
            <View style={styles.coverRule} />
            <Text style={styles.coverTitle}>The{'\n'}Weekly{'\n'}Blueprint</Text>
            <Text style={styles.coverSub}>{theme || 'The structure behind your success.'}</Text>
            <View style={{ flex: 1 }} />
            <View style={styles.coverOpenBtn}>
              <Text style={styles.coverOpenText}>Open the issue</Text>
              <ChevronRight size={16} color="#1E3A5F" strokeWidth={2.4} />
            </View>
            <Text style={styles.coverSwipeText}>Or swipe to turn the page</Text>
          </LinearGradient>
        </TouchableOpacity>
      )

    // Cover and blocks pages from the issue layout (see lib/weekly/layout.js).
    case 'cover-v2':
      return <CoverPage page={page} index={index} total={total} issue={issue} accent={accent} onNext={() => onJump(index + 1)} />

    case 'blocks':
      return <BlocksPage page={page.page} sec={page.sec || null} issue={issue} accent={accent} navigation={navigation} onShare={d.sharePage} />

    // Ireland Wrapped cover (issue data: theme and issue number).
    case 'wrapped-cover':
      return <WrappedCover wrapped={data.wrapped} issue={issue} onOpen={() => onJump(1)} />

    // One Wrapped page. page.w is the cleaned page, page.section its section.
    case 'wrapped':
      return (
        <WrappedPage
          page={page.w}
          section={page.section}
          navigation={navigation}
          allPages={data.wrapped}
          pageKey={`${issue?.id || 'issue'}:${page.n}`}
          onJump={onJump}
        />
      )

    case 'contents':
      return (
        <View style={[styles.pageInner, { paddingTop: 0, paddingHorizontal: 0 }]}>
          {/* The blurred navy photo opener, as on the facing page of the contents spread. */}
          <View style={{ height: 150, backgroundColor: '#0E1C34', overflow: 'hidden', justifyContent: 'flex-end', paddingHorizontal: 24, paddingBottom: 16 }}>
            {data.coverPhoto ? <RNImage source={{ uri: data.coverPhoto }} blurRadius={26} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.6 }} /> : null}
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(14,28,52,0.6)' }} />
            <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 11, letterSpacing: 3, color: 'rgba(245,240,232,0.72)' }}>{issueLabel}</Text>
            <Text numberOfLines={2} style={{ fontFamily: 'DMSerifDisplay_400Regular', fontSize: 26, lineHeight: 31, color: '#F5F0E8', marginTop: 6 }}>{theme || 'The structure behind your success.'}</Text>
          </View>
          <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 18 }}>
          <Text style={styles.pageKicker}>{data.wrapped ? 'EVERYTHING IN THIS ISSUE' : 'YOUR BLUEPRINT THIS WEEK'}</Text>
          <Text style={styles.pageHeading}>What's inside</Text>
          <View style={styles.tocSheet}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {(Array.isArray(page.entries) ? page.entries : NO_LIST).map((e, n) => (
                <TouchableOpacity accessibilityRole="button" key={`${n}:${e.label}`} style={[styles.tocRow, n > 0 && styles.tocRowBorder]} activeOpacity={0.7} onPress={() => onJump(e.page)}>
                  <Text style={styles.tocNum}>{String(n + 1).padStart(2, '0')}</Text>
                  {!!e.accent && <View style={[styles.tocDot, { backgroundColor: e.accent }]} />}
                  <Text style={styles.tocLabel} numberOfLines={1}>{e.label}</Text>
                  <View style={styles.tocLeader} />
                  <Text style={styles.tocPageNum}>{e.page + 1}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          <Text style={styles.tocHint}>Tap a section to turn straight to it.</Text>
          <TouchableOpacity
            style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Past issues and saved pages"
            onPress={() => { try { navigation?.navigate('WeeklyArchive') } catch { /* the link is optional */ } }}
          >
            <Text style={[styles.tocHint, { textDecorationLine: 'underline' }]}>Past issues and saved pages</Text>
          </TouchableOpacity>
          </View>
        </View>
      )

    // ── Deals & Discounts ──────────────────────────────────────────────────
    case 'deals-1':
    case 'deals-2': {
      const half = Math.ceil(deals.length / 2)
      const slice = page.type === 'deals-1' ? deals.slice(0, half) : deals.slice(half)
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>{page.type === 'deals-1' ? "THIS WEEK'S DEALS" : 'MORE FOR LESS'}</Text>
          <Text style={styles.pageHeading}>{page.type === 'deals-1' ? 'Deals & Discounts' : 'More partners, more savings'}</Text>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ marginTop: 18 }}>
            {slice.length === 0 ? (
              <EmptyNote>No live deals to show right now. Check back soon.</EmptyNote>
            ) : slice.map(d => (
              <View key={d.key} style={styles.dealRow}>
                {d.logo ? (
                  <View style={styles.dealLogo}><Image source={d.logo} style={styles.dealLogoImg} resizeMode="contain" /></View>
                ) : d.initials ? (
                  <View style={[styles.dealLogo, { backgroundColor: d.initBg }]}><Text style={styles.dealMono}>{d.initials}</Text></View>
                ) : null}
                <View style={{ flex: 1 }}>
                  <Text style={styles.dealBrand}>{d.brand}</Text>
                  <Text style={styles.dealTitle}>{d.text}</Text>
                  {!!d.description && <Text style={styles.dealDesc} numberOfLines={2}>{d.description}</Text>}
                  {!!d.code && (
                    <View style={styles.dealCodeRow}>
                      <Text style={styles.dealCode} selectable>{d.code}</Text>
                      <TouchableOpacity
                        onPress={() => { Clipboard.setStringAsync(d.code).catch(() => {}) }}
                        accessibilityRole="button" accessibilityLabel={`Copy code ${d.code}`}
                        style={styles.dealCopy}
                      >
                        <Text style={styles.dealCopyText}>Copy</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )
    }

    case 'deal-room':
      return (
        <LinearGradient colors={[shade(colors.chromeBg, -10), colors.chromeBg, shade(colors.chromeBg, 12)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.pageInner, styles.postPage]}>
          <View style={{ flex: 1 }} />
          <Crown size={34} color={colors.chromeFg} strokeWidth={1.5} />
          <Text style={styles.postPageTitle}>The Deal Room</Text>
          <Text style={[styles.postPageBody, { marginTop: 10 }]}>
            {isPro
              ? 'You have full access. Every Lifestyle Partner deal is unlocked, not just Mental Health.'
              : 'Pro unlocks every Lifestyle Partner deal on the platform, not just Mental Health, which is always free for everyone.'}
          </Text>
          {/* iOS and Android: no purchase CTA in the app, status only (neutral billing). */}
          {!isPro && !NATIVE_NEUTRAL_BILLING && (
            <TouchableOpacity accessibilityRole="button" style={styles.postPageCta} activeOpacity={0.8} onPress={() => Linking.openURL(WEBSITE_LINKS.pricing)}>
              <Text style={styles.postPageCtaText}>Upgrade to Pro</Text>
            </TouchableOpacity>
          )}
          <View style={{ flex: 1 }} />
        </LinearGradient>
      )

    // ── Coach Spotlight ─────────────────────────────────────────────────────
    case 'coach-1':
    case 'coach-2': {
      const coach = page.type === 'coach-1' ? coaches[0] : coaches[1]
      if (!coach) return <View style={styles.pageInner}><EmptyNote>No coach available this week.</EmptyNote></View>
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>COACH SPOTLIGHT</Text>
          <View style={styles.coachAvatarRing}><GraduationCap size={28} color={colors.textPrimary} strokeWidth={1.5} /></View>
          <Text style={styles.coachName}>{coach.name}</Text>
          <Text style={styles.coachTitle}>{coach.title || coach.category}</Text>
          <Text style={styles.coachExpertise}>{coach.services?.[0] || coach.category}</Text>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ marginTop: 12 }}>
            <Text style={styles.coachBio}>{coach.bio}</Text>
          </ScrollView>
          <TouchableOpacity accessibilityRole="button"
            style={styles.adRightCta}
            activeOpacity={0.8}
            onPress={() => navigation.getParent()?.navigate('Home', { screen: 'CoachProfile', params: { coach } })}
          >
            <Text style={styles.adRightCtaText}>View Coach Profile</Text>
            <ChevronRight size={14} color={colors.accentFg} />
          </TouchableOpacity>
        </View>
      )
    }

    // ── Foundation Blueprint ────────────────────────────────────────────────
    case 'foundation-1':
    case 'foundation-2': {
      const topic = (page.type === 'foundation-1' ? foundationTopics[0] : foundationTopics[1]) || FOUNDATION_TOPICS[page.type === 'foundation-1' ? 0 : 1]
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>{page.type === 'foundation-1' ? 'FOUNDATION FOCUS' : 'BUILD YOUR FOUNDATION'}</Text>
          <Text style={styles.pageHeading}>{topic.service}</Text>
          <Text style={styles.bodyText}>{topic.tip}</Text>
          <View style={{ flex: 1 }} />
          <Text style={styles.needHelpLabel}>Need help with yours?</Text>
          <TouchableOpacity accessibilityRole="button"
            style={styles.adRightCta}
            activeOpacity={0.8}
            onPress={() => navigation.getParent()?.navigate('Home', { screen: 'Foundation' })}
          >
            <Text style={styles.adRightCtaText}>Explore This Foundation Blueprint</Text>
            <ChevronRight size={14} color={colors.accentFg} />
          </TouchableOpacity>
        </View>
      )
    }

    // ── Campus Connect & Events ─────────────────────────────────────────────
    // The week's top event used to get its own standalone divider page
    // (campus-events-highlight) repeating the same first entry shown just
    // below in the list — pure duplication of a single line. Folded into a
    // highlight card at the top of campus-events-1 instead: same "here's
    // the one to know about" treatment, no information lost, one fewer page.
    case 'campus-events-1':
    case 'campus-events-2': {
      const lines = (content.campus_events?.lines || []).filter(Boolean)
      const half = Math.ceil(lines.length / 2)
      const slice = page.type === 'campus-events-1' ? lines.slice(0, half) : lines.slice(half)
      const [hInstitution, hEvent, hDate, hLocation] = page.type === 'campus-events-1' ? parsePipe(lines[0]) : []
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>CAMPUS CONNECT</Text>
          <Text style={styles.pageHeading}>{page.type === 'campus-events-1' ? "What's happening in your community?" : 'More across Ireland'}</Text>
          {page.type === 'campus-events-1' && !!hEvent && (
            <View style={styles.eventHighlightCard}>
              <Text style={styles.eventHighlightKicker}>THIS WEEK'S TOP EVENT</Text>
              <Text style={styles.eventHighlightTitle}>{hEvent}</Text>
              <Text style={styles.eventHighlightSub}>{hInstitution}{hDate ? ` · ${hDate}` : ''}{hLocation ? ` · ${hLocation}` : ''}</Text>
            </View>
          )}
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ marginTop: 16 }}>
            {slice.length === 0 ? (
              <EmptyNote>No events published for this issue yet.</EmptyNote>
            ) : slice.map((line, i) => {
              const [institution, event, date, location] = parsePipe(line)
              return (
                <View key={i} style={styles.eventRow}>
                  <Text style={styles.eventInstitution}>{institution}</Text>
                  <Text style={styles.eventTitle}>{event}</Text>
                  <View style={styles.eventMetaRow}>
                    {!!date && <Text style={styles.eventMeta}>{date}</Text>}
                    {!!location && <Text style={styles.eventMeta}>· {location}</Text>}
                  </View>
                </View>
              )
            })}
          </ScrollView>
        </View>
      )
    }

    case 'off-campus': {
      const lines = (content.campus_events?.lines || []).filter(Boolean)
      const byCity = {}
      lines.forEach(line => {
        const [, event, date, location] = parsePipe(line)
        const city = location || 'Ireland'
        if (!byCity[city]) byCity[city] = []
        byCity[city].push({ event, date })
      })
      const cities = Object.keys(byCity)
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>TRAVELLING THIS WEEK?</Text>
          <Text style={styles.pageHeading}>What's on around Ireland</Text>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ marginTop: 16 }}>
            {cities.length === 0 ? (
              <EmptyNote>Nothing published for this issue yet.</EmptyNote>
            ) : cities.map(city => (
              <View key={city} style={{ marginBottom: 14 }}>
                <Text style={styles.cityLabel}>{city}</Text>
                {byCity[city].map((e, i) => (
                  <Text key={i} style={styles.cityEvent}>{e.event}{e.date ? ` · ${e.date}` : ''}</Text>
                ))}
              </View>
            ))}
          </ScrollView>
        </View>
      )
    }

    // ── Student Spotlight ────────────────────────────────────────────────────
    case 'student-spotlight-grid': {
      const lines = (content.student_spotlight?.lines || []).filter(Boolean)
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>THIS WEEK'S STUDENT STORIES</Text>
          <Text style={styles.pageHeading}>Student Spotlight</Text>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ marginTop: 16 }}>
            {lines.length === 0 ? (
              <EmptyNote>No student stories published for this issue yet.</EmptyNote>
            ) : lines.map((line, i) => {
              const [name, headline, teaser] = parsePipe(line)
              return (
                <View key={i} style={styles.storyCard}>
                  <Text style={styles.storyName}>{name}</Text>
                  <Text style={styles.storyHeadline}>{headline}</Text>
                  {!!teaser && <Text style={styles.storyTeaser} numberOfLines={2}>{teaser}</Text>}
                </View>
              )
            })}
          </ScrollView>
        </View>
      )
    }

    case 'student-spotlight-featured': {
      const s = content.student_spotlight || {}
      const hasFeatured = !!s.featuredName
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>STUDENT STORY</Text>
          {!hasFeatured ? (
            <EmptyNote>No featured story published for this issue yet.</EmptyNote>
          ) : (
            <>
              <Text style={styles.storyQuote}>"{s.featuredTeaser}"</Text>
              <Text style={styles.storyByline}>{s.featuredName}</Text>
              <View style={{ flex: 1 }} />
              <Text style={styles.needHelpLabel}>Want to read the rest?</Text>
              <TouchableOpacity accessibilityRole="button"
                style={styles.adRightCta}
                activeOpacity={0.8}
                onPress={() => Linking.openURL(s.featuredSlug ? `${WEBSITE_LINKS.blog}/${s.featuredSlug}` : WEBSITE_LINKS.blog)}
              >
                <Text style={styles.adRightCtaText}>Read the Full Story</Text>
                <ChevronRight size={14} color={colors.accentFg} />
              </TouchableOpacity>
            </>
          )}
        </View>
      )
    }

    // ── Campus Guide ─────────────────────────────────────────────────────────
    case 'campus-guide': {
      const g = content.campus_guide || {}
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>THIS WEEK'S COMMUNITY GUIDE</Text>
          {!g.title ? (
            <EmptyNote>No guide published for this issue yet.</EmptyNote>
          ) : (
            <>
              <Text style={styles.pageHeading}>{g.title}</Text>
              <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}><Text style={styles.bodyText}>{g.body}</Text></ScrollView>
              <Text style={styles.needHelpLabel}>There's more to this guide…</Text>
              <TouchableOpacity accessibilityRole="button"
                style={styles.adRightCta}
                activeOpacity={0.8}
                onPress={() => navigation.getParent()?.navigate('Home', { screen: 'CampusConnect' })}
              >
                <Text style={styles.adRightCtaText}>Find out more in Campus Connect</Text>
                <ChevronRight size={14} color={colors.accentFg} />
              </TouchableOpacity>
            </>
          )}
        </View>
      )
    }

    // ── Lifestyle Edit ───────────────────────────────────────────────────────
    case 'lifestyle-edit':
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>THE LIFESTYLE EDIT</Text>
          <Text style={styles.pageHeading}>This week in fashion</Text>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ marginTop: 16 }}>
            {lifestylePartners.length === 0 ? (
              <EmptyNote>No Lifestyle fashion partners are live this week.</EmptyNote>
            ) : lifestylePartners.map(p => (
              <TouchableOpacity accessibilityRole="button" key={p.id} style={styles.dealRow} activeOpacity={0.8} onPress={() => navigation.getParent()?.navigate('Home', { screen: 'Lifestyle' })}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.dealBrand}>{p.brand}</Text>
                  <Text style={styles.dealTitle}>{p.tagline || p.category}</Text>
                  {!!p.deal && <Text style={styles.dealDesc}>{p.deal}</Text>}
                </View>
                <ChevronRight size={14} color={colors.light} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )

    // ── Marketplace ──────────────────────────────────────────────────────────
    case 'marketplace':
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>THE UBP MARKETPLACE</Text>
          <Text style={styles.pageHeading}>Offer a skill. Buy. Sell.</Text>
          <Text style={[styles.bodyText, { marginTop: 4 }]}>
            Photography, tutoring, graphic design, and freelancing in the Skills Marketplace, or
            buy and sell items with people across Ireland. No auto-expiry: you mark your own
            listing sold whenever it's done.
          </Text>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ marginTop: 12 }}>
            {marketplaceAds.length === 0 ? (
              <EmptyNote>No marketplace listings yet. Be the first to post one.</EmptyNote>
            ) : marketplaceAds.map(ad => (
              <View key={ad.id} style={styles.dealRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.dealTitle}>{ad.title}</Text>
                  <Text style={styles.dealDesc} numberOfLines={2}>{ad.description}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
          <TouchableOpacity accessibilityRole="button" style={styles.secondaryCta} activeOpacity={0.8} onPress={() => navigation.navigate('Marketplace')}>
            <ShoppingBag size={14} color={colors.textPrimary} strokeWidth={2.5} />
            <Text style={styles.secondaryCtaText}>Open the Marketplace</Text>
          </TouchableOpacity>
        </View>
      )

    // ── Blog ─────────────────────────────────────────────────────────────────
    case 'blog':
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>FROM THE BLOG</Text>
          <Text style={styles.pageHeading}>Real Irish education news</Text>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ marginTop: 14 }}>
            {getPosts().slice(0, 6).map(post => (
              <TouchableOpacity accessibilityRole="button" key={post.slug} activeOpacity={0.8} onPress={() => navigation.navigate('Article', { slug: post.slug })}>
                <View style={styles.blogCard}>
                  <View style={styles.categoryPill}><Text style={styles.categoryPillText}>{post.category}</Text></View>
                  <Text style={styles.blogTitle} numberOfLines={2}>{post.title}</Text>
                  <View style={styles.blogMetaRow}>
                    <Text style={styles.blogMetaText}>{formatDate(post.date)}</Text>
                    <View style={styles.metaDivider} />
                    <Clock size={11} color={colors.light} />
                    <Text style={styles.blogMetaText}>{calcReadTime(post.sections)}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity accessibilityRole="button" style={styles.secondaryCta} activeOpacity={0.8} onPress={() => navigation.navigate('Blog')}>
            <BookOpen size={14} color={colors.textPrimary} strokeWidth={2.5} />
            <Text style={styles.secondaryCtaText}>Read the Full Blog</Text>
          </TouchableOpacity>
        </View>
      )

    // ── UBP Team ─────────────────────────────────────────────────────────────
    case 'team': {
      const t = content.team || {}
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>BUILD WITH UBP</Text>
          <Text style={styles.pageHeading}>Meet the Team</Text>
          {!t.name ? (
            <EmptyNote>No team spotlight published for this issue yet.</EmptyNote>
          ) : (
            <View style={{ marginTop: 10 }}>
              <Text style={styles.storyName}>{t.name}</Text>
              <Text style={styles.coachExpertise}>{t.role}</Text>
              <Text style={[styles.bodyText, { marginTop: 10 }]}>{t.intro}</Text>
            </View>
          )}
          <View style={{ flex: 1 }} />
          <Text style={styles.needHelpLabel}>Think you could contribute to UBP?</Text>
          <TouchableOpacity accessibilityRole="button" style={styles.adRightCta} activeOpacity={0.8} onPress={() => Linking.openURL('mailto:' + SUPPORT_EMAIL + '?subject=' + encodeURIComponent('Join the UniBlueprint Team'))}>
            <Text style={styles.adRightCtaText}>Join the Team</Text>
            <ChevronRight size={14} color={colors.accentFg} />
          </TouchableOpacity>
        </View>
      )
    }

    // ── Money Moves ──────────────────────────────────────────────────────────
    case 'money-moves': {
      const mm = content.money_moves || {}
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>THIS WEEK'S FINANCIAL TIP</Text>
          <Text style={styles.pageHeading}>Money Moves</Text>
          {!mm.tip ? (
            <EmptyNote>No financial tip published for this issue yet.</EmptyNote>
          ) : (
            <>
              <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}><Text style={styles.bodyText}>{mm.tip}</Text></ScrollView>
              <Text style={styles.coachExpertise}>{mm.coachName || 'UniBlueprint Investment Coach'}</Text>
            </>
          )}
          <View style={{ flex: 1 }} />
          <TouchableOpacity accessibilityRole="button" style={styles.secondaryCta} activeOpacity={0.8} onPress={() => navigation.getParent()?.navigate('Home', { screen: 'Budgeting' })}>
            <Wallet size={14} color={colors.textPrimary} strokeWidth={2} />
            <Text style={styles.secondaryCtaText}>Open the Budgeting Tool</Text>
          </TouchableOpacity>
        </View>
      )
    }

    // ── The Coach Board ──────────────────────────────────────────────────────
    case 'coach-board': {
      const lines = (content.coach_board?.lines || []).filter(Boolean)
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>ONE TIP. MULTIPLE COACHES.</Text>
          <Text style={styles.pageHeading}>The Coach Board</Text>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ marginTop: 16 }}>
            {lines.length === 0 ? (
              <EmptyNote>No coach tips published for this issue yet.</EmptyNote>
            ) : lines.map((line, i) => {
              const [name, role, quote] = parsePipe(line)
              return (
                <View key={i} style={styles.quoteCard}>
                  <Text style={styles.quoteRole}>{(role || '').toUpperCase()}</Text>
                  <Text style={styles.quoteText}>{quote}</Text>
                  <Text style={styles.quoteName}>{name}</Text>
                </View>
              )
            })}
          </ScrollView>
        </View>
      )
    }

    // ── UBP Board / Week Ahead ───────────────────────────────────────────────
    // Two short bullet-list pages, same rendering, rarely more than a
    // handful of lines each — combined onto one page as two sections rather
    // than two nearly-empty pages back to back. Both content sections (and
    // both editor fields in weekly_issue_content) are unchanged, still
    // editable independently; only the page they render on is shared now.
    case 'ubp-board-week-ahead': {
      const ubpLines = (content.ubp_board?.lines || []).filter(Boolean)
      const weekLines = (content.week_ahead?.lines || []).filter(Boolean)
      const bulletList = lines => lines.length === 0 ? (
        <EmptyNote>Nothing published for this issue yet.</EmptyNote>
      ) : (
        <View style={{ gap: 14, marginTop: 16 }}>
          {lines.map((line, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
              <View style={styles.bulletDot} />
              <Text style={styles.bulletText}>{line}</Text>
            </View>
          ))}
        </View>
      )
      return (
        <View style={styles.pageInner}>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
            <Text style={styles.pageKicker}>WHAT'S HAPPENING AT UBP?</Text>
            <Text style={styles.pageHeading}>The UBP Board</Text>
            {bulletList(ubpLines)}

            <View style={styles.sectionDivider} />

            <Text style={styles.pageKicker}>PLAN AHEAD</Text>
            <Text style={styles.pageHeading}>The Week Ahead</Text>
            {bulletList(weekLines)}
          </ScrollView>
        </View>
      )
    }

    // ── The Ad Board ──────────────────────────────────────────────────────────
    case 'ad-board':
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>THIS WEEK'S AD BOARD</Text>
          <Text style={styles.pageHeading}>The Ad Board</Text>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ marginTop: 14 }}>
            {[...curatedAds, ...liveBoardAds].length === 0 ? (
              <EmptyNote>No ads live right now. Be the first to post one.</EmptyNote>
            ) : [...curatedAds, ...liveBoardAds].map(ad => {
              const cat = ad.category ? CATEGORY[ad.category] : null
              return (
                <TouchableOpacity accessibilityRole="button"
                  key={ad.id}
                  style={styles.adBoardRow}
                  activeOpacity={0.8}
                  onPress={() => {
                    // A live ad's own booking link opens directly; every
                    // curated partner opens the branded contact card
                    // instead, same as AdBoardScreen.jsx.
                    const url = ad.link || ad.target_url
                    if (url) return Linking.openURL(url)
                    setContactAd(ad)
                  }}
                >
                  <View style={[styles.adBoardIcon, { backgroundColor: cat?.bg || '#F5F0E8' }]}>
                    {cat ? <cat.Icon size={16} color={cat.color} strokeWidth={1.8} /> : <Megaphone size={16} color={colors.navy} strokeWidth={1.8} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.dealBrand}>{ad.brand || ad.title}</Text>
                    <Text style={styles.dealTitle} numberOfLines={1}>{ad.title}</Text>
                  </View>
                  <ChevronRight size={14} color={colors.light} />
                </TouchableOpacity>
              )
            })}
          </ScrollView>
          <TouchableOpacity accessibilityRole="button" style={styles.secondaryCta} activeOpacity={0.8} onPress={onOpenPost}>
            <Plus size={14} color={colors.textPrimary} strokeWidth={2.5} />
            <Text style={styles.secondaryCtaText}>Advertise With Us</Text>
          </TouchableOpacity>
          <PartnerContactModal ad={contactAd} visible={!!contactAd} onClose={() => setContactAd(null)} />
        </View>
      )

    // ── Blueprint Feature ─────────────────────────────────────────────────────
    case 'blueprint-feature': {
      const bf = content.blueprint_feature || {}
      return (
        <LinearGradient colors={[shade(colors.chromeBg, -10), colors.chromeBg, shade(colors.chromeBg, 12)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.pageInner, styles.postPage]}>
          <View style={{ flex: 1 }} />
          <Award size={32} color={colors.chromeFg} strokeWidth={1.5} />
          {!bf.title ? (
            <Text style={[styles.postPageBody, { marginTop: 12 }]}>No feature published for this issue yet.</Text>
          ) : (
            <>
              {!!bf.kicker && <Text style={styles.pageKickerLight}>{bf.kicker.toUpperCase()}</Text>}
              <Text style={styles.postPageTitle}>{bf.title}</Text>
              <Text style={[styles.postPageBody, { marginTop: 10 }]}>{bf.body}</Text>
            </>
          )}
          <View style={{ flex: 1 }} />
        </LinearGradient>
      )
    }

    // ── Founders' Note ────────────────────────────────────────────────────────
    case 'founders-note': {
      const fn = content.founders_note || {}
      return (
        <View style={styles.pageInner}>
          <Text style={styles.pageKicker}>THE FOUNDERS' NOTE</Text>
          <Text style={styles.pageHeading}>A word from the founders</Text>
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ marginTop: 14 }}>
            {!fn.body ? <EmptyNote>No founders' note published for this issue yet.</EmptyNote> : <Text style={styles.bodyText}>{fn.body}</Text>}
          </ScrollView>
        </View>
      )
    }

    case 'closing':
      return (
        <LinearGradient colors={[shade(colors.chromeBg, 10), colors.chromeBg, shade(colors.chromeBg, -12)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.pageInner, styles.coverPage]}>
          <View style={{ flex: 1 }} />
          <UBPLogo height={26} color={colors.chromeFg} />
          <Text style={styles.closingBig}>That's a wrap.</Text>
          <Text style={styles.backCoverText}>
            Thanks for spending part of your week with us.{'\n'}Keep building. Keep learning. Keep moving forward.{'\n\n'}We'll see you next week.
          </Text>
          <View style={{ flex: 1 }} />
        </LinearGradient>
      )

    default:
      return null
  }
}

// ── Page wrapper: a page turn ───────────────────────────────────────────────
// As you swipe, the page you are leaving hinges on its left edge (the spine)
// and swings toward you while it slides away and darkens, and the page coming
// in is first in the shadow of the turning one, then lights up. The cover
// turns the same way, so opening the issue feels like opening a book.

