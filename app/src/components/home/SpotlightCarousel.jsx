import { useEffect, useRef, useState } from 'react'
import { useIsFocused } from '@react-navigation/native'
import { View, Text, TouchableOpacity, ScrollView, Platform, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { ChevronRight } from 'lucide-react-native'
import { fonts, radius, shadows } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { PartnerHeroImage } from '../lifestyle/PartnerCards'
import BankCard from '../lifestyle/wallet/BankCard'
import { CoachHeroCard } from '../elevation/FeaturedCoaches'
import { getCardConfig } from '../../data/partnerCards'

// ─── Home dashboard "Trending Right Now" carousel ─────────────────────────
//
// The founder's own words: the old Home feed leaned on "two random deals
// that aren't even real". This is the replacement — a hand-curated
// (featured_content, see lib/featuredContent.js), auto-advancing rotation
// of the app's actual real content: a real Foundation Blueprint service, a
// real coach, a real Lifestyle partner, a real Campus/Course Connect board.
// Every field on a slide is live-resolved, not static copy — see
// fetchSpotlightSlides(), which now also rotates a capped 2-3 item window
// per category rather than dumping every pinned item on Home at once.
//
// Phase 20: promoted from a small strip under Quick Access to Home's visual
// anchor — a big, letterboxed photo up top (reusing PartnerCards'
// PartnerHeroImage, the same aspect-ratio-safe, never-cropped frame used
// for Lifestyle partner photos) with the navy "studio lighting" caption
// panel from the original design underneath it, rather than a small corner
// chip. A photo, wherever it comes from — a bundled coach/partner
// require()'d asset or a founder-uploaded Storage URL — is always shown
// full-frame via resizeMode 'contain', never cropped to fit.
//
// Visual treatment aims at the founder's "studio lighting" brief: a deep
// navy gradient caption panel with a soft gold highlight glancing off one
// corner (the `LinearGradient` overlay below), rather than a flat colour
// block — the same technique WeeklyBlueprintScreen uses for its editorial
// pages.

const AUTO_ADVANCE_MS = 5500
const HERO_ASPECT_RATIO = 16 / 10

function shade(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const r = Math.max(0, Math.min(255, (num >> 16) + amt))
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt))
  const b = Math.max(0, Math.min(255, (num & 0x0000ff) + amt))
  return `#${(0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1)}`
}

// Big hero visual up top — a real photo (PartnerHeroImage's cream-letterbox,
// resizeMode 'contain' frame, so it's never cropped) when the slide has one,
// or a large icon/emoji/initials treatment on a tinted panel of the same
// aspect ratio when it doesn't, so every slide holds the same overall
// height. Icon (a lucide-react-native component, e.g. from CAMPUS_BOARDS /
// COURSE_BOARDS) takes priority, then emoji/icon (a string), then the
// title-initial as the last resort — same dual-support pattern as
// FeatureCard.jsx.
function SlideHero({ slide }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  if (slide.photoUrl) {
    // photoUrl is either a remote URL string (a founder-uploaded photo/logo)
    // or a local require()'d image module (a bundled coach/partner hero
    // shot) — PartnerHeroImage already handles both source shapes.
    return (
      <PartnerHeroImage
        source={slide.photoUrl}
        aspectRatio={HERO_ASPECT_RATIO}
        style={styles.heroFrame}
      />
    )
  }
  const tint = slide.initBg ? shade(slide.initBg, -20) : shade(colors.navy, -6)
  const emoji = slide.emoji || slide.icon
  return (
    <View style={[styles.heroFallback, { backgroundColor: tint }]}>
      {slide.Icon ? (
        <slide.Icon size={44} color="rgba(245,240,232,0.85)" strokeWidth={1.6} />
      ) : emoji ? (
        <Text style={styles.heroFallbackEmoji}>{emoji}</Text>
      ) : (
        <Text style={styles.heroFallbackInitials}>{slide.initials || slide.title?.[0] || '★'}</Text>
      )}
    </View>
  )
}

// Partners show the same brand card as the Lifestyle wallet. Coaches show the same hero
// card as Elevation, with the verified tick. A slim bar underneath says what it is.
function BrandSlide({ slide, width, onPress }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  const partner = slide.cardPartner
  const coach = slide.cardCoach
  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={onPress}
      style={[styles.slideOuter, { width }]}
      accessible
      accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
      accessibilityLabel={`${slide.title}, ${slide.ctaLabel}`}
    >
      <View style={styles.slideCard}>
        {partner ? (
          <BankCard partner={partner} cfg={getCardConfig(partner)} width={width} variant="static" hideHeart />
        ) : (
          <CoachHeroCard coach={coach} width={width} aspect={0.8} style={{ borderRadius: 0, shadowOpacity: 0, elevation: 0 }} />
        )}
        <View style={styles.brandBar}>
          <Text style={styles.brandKicker}>{slide.kicker?.toUpperCase()}</Text>
          <View style={styles.ctaRow}>
            <Text style={styles.brandCta}>{slide.ctaLabel}</Text>
            <ChevronRight size={14} color={colors.cream} strokeWidth={2.4} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )
}

function Slide({ slide, width, onPress }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  if (slide.cardPartner || slide.cardCoach) return <BrandSlide slide={slide} width={width} onPress={onPress} />
  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={onPress}
      style={[styles.slideOuter, { width }]}
      accessibilityRole="button"
      accessibilityLabel={`${slide.title}, ${slide.ctaLabel}`}
    >
      <View style={styles.slideCard}>
        <SlideHero slide={slide} />

        <LinearGradient
          colors={[shade(colors.navy, -10), colors.navy, shade(colors.navy, 14)]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={styles.captionArea}
        >
          {/* Soft gold "studio light" glancing off the top-right corner */}
          <View pointerEvents="none" style={styles.lightGlow} />

          <Text style={styles.kicker}>{slide.kicker?.toUpperCase()}</Text>
          <Text style={styles.slideTitle} numberOfLines={2}>{slide.title}</Text>
          {!!slide.subtitle && (
            <Text style={styles.slideSubtitle} numberOfLines={2}>{slide.subtitle}</Text>
          )}
          {!!(slide.priceLabel || slide.body) && (
            <Text style={styles.slideMeta} numberOfLines={1}>{slide.priceLabel || slide.body}</Text>
          )}

          <View style={styles.ctaRow}>
            <Text style={styles.ctaText}>{slide.ctaLabel}</Text>
            <ChevronRight size={14} color={colors.cream} strokeWidth={2.4} />
          </View>
        </LinearGradient>
      </View>
    </TouchableOpacity>
  )
}

export default function SpotlightCarousel({ slides, onSlidePress }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  const [containerWidth, setContainerWidth] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const scrollRef = useRef(null)
  const indexRef = useRef(0)
  const interactingRef = useRef(false)

  // Auto-advance, paused while the user has a finger on the carousel — a
  // manual swipe always wins, per spec ("manual swipe override").
  const isFocused = useIsFocused()
  useEffect(() => {
    if (!isFocused || slides.length < 2 || containerWidth === 0) return
    const id = setInterval(() => {
      if (interactingRef.current) return
      const next = (indexRef.current + 1) % slides.length
      // Going back to the first slide jumps, so it does not sweep across the empty ones.
      scrollRef.current?.scrollTo({ x: next * containerWidth, animated: next !== 0 })
      indexRef.current = next
      setActiveIndex(next)
    }, AUTO_ADVANCE_MS)
    return () => clearInterval(id)
  }, [isFocused, slides.length, containerWidth])

  function goTo(i) {
    indexRef.current = i
    setActiveIndex(i)
    scrollRef.current?.scrollTo({ x: i * containerWidth, animated: true })
  }

  function onMomentumEnd(e) {
    interactingRef.current = false
    if (containerWidth === 0) return
    const idx = Math.round(e.nativeEvent.contentOffset.x / containerWidth)
    indexRef.current = idx
    setActiveIndex(idx)
  }

  if (slides.length === 0) return null

  return (
    <View onLayout={e => setContainerWidth(e.nativeEvent.layout.width)}>
      {containerWidth > 0 && (
        <>
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScrollBeginDrag={() => { interactingRef.current = true }}
            onMomentumScrollEnd={onMomentumEnd}
            style={styles.scroller}
          >
            {/* Only the slide on screen and its neighbours are built. A slide can hold a
                whole discount card, and building all of them at once uses a lot of memory. */}
            {slides.map((slide, i) => (
              Math.abs(i - activeIndex) <= 1 ? (
                <Slide
                  key={slide.id}
                  slide={slide}
                  width={containerWidth}
                  onPress={() => onSlidePress(slide)}
                />
              ) : (
                <View key={slide.id} style={{ width: containerWidth }} />
              )
            ))}
          </ScrollView>

          {slides.length > 1 && (
            <View style={styles.dots}>
              {slides.map((s, i) => (
                <TouchableOpacity
                  key={s.id}
                  onPress={() => goTo(i)}
                  activeOpacity={0.7}
                  hitSlop={{ top: 18, bottom: 18, left: 6, right: 6 }}
                  accessibilityRole="button"
                  accessibilityLabel={`Show slide ${i + 1} of ${slides.length}`}
                  accessibilityState={{ selected: i === activeIndex }}
                >
                  <View style={[styles.dot, i === activeIndex && styles.dotActive]} />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  )
}

function __gs_styles(colors) {
  return StyleSheet.create({
  scroller: { borderRadius: radius.card + 4, overflow: 'hidden' },
  slideOuter: { ...shadows.elevated },
  // Outer card clips both the hero photo (top) and the caption panel
  // (bottom) to one shared, slightly larger radius than a normal card —
  // this is Home's visual anchor now, so it reads a step above a regular
  // Card. Height is never fixed: it's the natural sum of the hero's
  // aspect-ratio box (HERO_ASPECT_RATIO, same width every slide) plus the
  // caption panel's own content, so every slide in the row lines up.
  slideCard: {
    borderRadius: radius.card + 4, overflow: 'hidden', backgroundColor: colors.navy,
  },
  // Hero frame — PartnerHeroImage supplies the aspect-ratio box, cream
  // letterbox fill, and resizeMode 'contain'; this just removes its own
  // corner radius so the outer card's radius is the only one that shows.
  heroFrame: { borderRadius: 0 },
  // Same aspect ratio as the photo frame (not a fixed height) so a
  // no-photo slide (emoji/initials) still lines up with its photo-bearing
  // neighbours as the carousel auto-advances.
  heroFallback: {
    width: '100%', aspectRatio: HERO_ASPECT_RATIO,
    alignItems: 'center', justifyContent: 'center',
  },
  heroFallbackEmoji: { fontSize: 52 },
  heroFallbackInitials: {
    fontFamily: fonts.sansBold, fontSize: 44, color: 'rgba(245,240,232,0.85)', letterSpacing: 1,
  },
  captionArea: {
    padding: 18, paddingTop: 15, overflow: 'hidden',
  },
  lightGlow: {
    position: 'absolute', top: -60, right: -40,
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(228,199,126,0.16)',
  },
  kicker: {
    fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 1.2,
    color: 'rgba(245,240,232,0.8)',
  },
  slideTitle: {
    fontFamily: fonts.serif, fontSize: 24, color: colors.cream,
    marginTop: 8, lineHeight: 27,
  },
  slideSubtitle: {
    fontFamily: fonts.sans, fontSize: 13, color: 'rgba(245,240,232,0.78)',
    marginTop: 5, lineHeight: 18,
  },
  slideMeta: {
    fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.cream,
    marginTop: 7,
  },
  brandBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, minHeight: 48 },
  brandKicker: { fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 1.2, color: 'rgba(245,240,232,0.75)' },
  brandCta: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.cream },
  ctaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 13 },
  ctaText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.cream },

  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.accentBg, width: 16 },
  })
}
