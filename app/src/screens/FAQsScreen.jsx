import { useState } from 'react'
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ChevronRight } from 'lucide-react-native'
import Card from '../components/ui/Card'
import ScreenHeader from '../components/ui/ScreenHeader'
import { fonts, spacing, radius } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { WEBSITE_LINKS } from '../constants/site'
import { useSafeGoBack } from '../hooks/useSafeGoBack'
import { useFoundationEnabled, useProFree } from '../hooks/useAppFlags'
import { VERIFIED_MEANING } from '../components/ui/VerifiedTick'
import { IS_NATIVE } from '../constants/platformPolicy'
import { SUPPORT_EMAIL } from '../constants/site'

const FAQS = [
  {
    q: 'Is UniBlueprint free to use?',
    a: 'Yes. UniBlueprint is free to join. Course Connect, Campus Connect, the Ad Board and Lifestyle deals are open to every member.',
  },
  {
    q: 'What is Course Connect?',
    a: 'Course Connect is the network across Ireland. Everyone on it is on the same course, a course of life, working to get better and reach a common goal. You might be a student, an apprentice or a worker. It is the default place for a post.',
  },
  {
    q: 'What is Campus Connect?',
    a: 'Campus Connect is your own community in the same situation. If you are at college, it is your campus. If you are an apprentice, it is your apprentice group. If you work, it is your industry group. You pick yours when you sign up.',
  },
  {
    q: 'How do Foundation Blueprint services work?',
    a: 'You submit your details and any existing documents through the app. Your submission is AI-assisted, and every output is always reviewed by a trained Campus Handler before it comes back to you within 48 hours (Standard) or within 24 hours (Premium).',
  },
  {
    q: 'What is a Campus Handler?',
    a: 'Campus Handlers are students or recent graduates trained by UniBlueprint to review and optimise career documents. They understand what employers in Ireland are actually looking for and apply that knowledge to every submission they handle.',
  },
  {
    q: 'How do I book a coach through Elevation Blueprint?',
    a: 'Open Elevation Blueprint from the menu, view each coach\'s profile and services, then tap "View Profile" to get in touch. Each coach agrees their own rates with you. Each coach manages their own availability.',
  },
  {
    q: 'How do partner deals work?',
    a: 'Partner deals are offers from Irish businesses that work with UniBlueprint. Tap any partner in the Lifestyle section to see the offer and how to claim it. Most deals ask you to mention UniBlueprint when booking.',
  },
  {
    q: 'What does Verified by UBP mean?',
    a: VERIFIED_MEANING,
  },
  {
    q: 'Is my data safe with UniBlueprint?',
    a: 'Yes. Your data is stored securely and we never sell or share your personal data with third parties. Your documents and profile information are used only to deliver our services to you.',
  },
  {
    q: 'How do I cancel or get a refund?',
    a: `If you are not satisfied with a service, contact us within 48 hours of delivery at ${SUPPORT_EMAIL} and we will work with you to resolve it.`,
    link: { label: 'Read our refund policy', url: WEBSITE_LINKS.refundPolicy },
  },
  {
    q: 'Can I become a Campus Handler or Coach?',
    a: 'Yes. We are always looking for motivated people to join our team. Tap "Become a Coach" in the Profile section to apply. For Campus Handler applications, contact us directly at ' + SUPPORT_EMAIL + '.',
  },
  {
    q: 'Who can join UniBlueprint?',
    a: 'UniBlueprint is open to students, apprentices and workers across Ireland. When you sign up, you tell us which one you are. Students also pick their college, and if yours is not listed you can select "Other".',
  },
]

// Questions about Foundation and its Campus Handlers. Left out while Foundation
// is closed on iOS and Android.
const FOUNDATION_FAQS = new Set(['How do Foundation Blueprint services work?', 'What is a Campus Handler?'])
const FOUNDATION_FAQ_NATIVE = 'You answer a short set of questions, one at a time. Your answers are saved to your Blueprint, so you can come back to read them and change them whenever you like. Foundation also has an example library and industry guides.'
// Pro, said plainly. The date comes from the pro_free_until switch. Prices only on the web.
function freeFaq(proFree, native) {
  const base = 'Yes. UniBlueprint is free to join. Course Connect, Campus Connect, the Ad Board and Lifestyle deals are open to every member.'
  if (!proFree.active) return base
  const free = ` Pro is free until ${proFree.label}.`
  return native ? base + free : `${base}${free} After that Pro is 6.99 euro a month or 49.99 euro a year. All services are half price during the free trial, and the trial is free.`
}

export default function FAQsScreen({ navigation }) {
  const { colors } = useTheme()
  const { enabled: foundationOpen } = useFoundationEnabled()
  const proFree = useProFree()
  const firstAnswer = freeFaq(proFree, IS_NATIVE)
  // iOS and Android never mention delivery tiers or timings: no ordering in the app.
  const baseFaqs = (IS_NATIVE ? FAQS.map(f => (f.q === 'How do Foundation Blueprint services work?' ? { ...f, a: FOUNDATION_FAQ_NATIVE } : f)) : FAQS)
    .map(f => (f.q === 'Is UniBlueprint free to use?' ? { ...f, a: firstAnswer } : f))
  const faqs = foundationOpen ? baseFaqs : baseFaqs.filter(f => !FOUNDATION_FAQS.has(f.q))
  const styles = getStyles(colors)
  const [open, setOpen] = useState(null)
  const insets = useSafeAreaInsets()
  const safeGoBack = useSafeGoBack(navigation)

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader
        variant="navy"
        onBack={safeGoBack}
        eyebrow="SUPPORT"
        title="FAQs"
        subtitle="Common questions, answered."
        style={styles.hero}
        titleStyle={styles.heroTitle}
      />

      <View style={styles.body}>
        <View style={{ gap: 10 }}>
          {faqs.map(({ q, a, link }, i) => (
            <TouchableOpacity
              key={i}
              activeOpacity={0.85}
              onPress={() => setOpen(open === i ? null : i)}
              accessibilityRole="button"
              accessibilityState={{ expanded: open === i }}
              accessibilityLabel={q}
            >
              <Card style={[styles.faqCard, open === i && styles.faqCardOpen]}>
                <View style={styles.faqTop}>
                  <Text style={styles.faqQ}>{q}</Text>
                  <ChevronRight
                    size={16}
                    color={colors.muted}
                    style={{ transform: [{ rotate: open === i ? '90deg' : '0deg' }], flexShrink: 0 }}
                  />
                </View>
                {open === i && (
                  <>
                    <Text style={styles.faqA}>{a}</Text>
                    {link && (
                      <Text
                        style={styles.faqLink}
                        onPress={() => Linking.openURL(link.url)}
                      >
                        {link.label}
                      </Text>
                    )}
                  </>
                )}
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        <Card style={styles.contactCard}>
          <Text style={styles.contactTitle}>Still have questions?</Text>
          <Text style={styles.contactSub}>
            We are happy to help. Reach out at{' '}
            <Text
              style={styles.contactEmail}
              onPress={() => Linking.openURL('mailto:' + SUPPORT_EMAIL)}
            >
              {SUPPORT_EMAIL}
            </Text>
          </Text>
        </Card>
      </View>
    </ScrollView>
  )
}

function getStyles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: {},

  hero: {
    backgroundColor: colors.chromeBg,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },
  heroTitle: { fontFamily: fonts.serif, fontSize: 34, color: colors.chromeFg, marginTop: 4 },

  body: { paddingHorizontal: spacing.md, paddingTop: spacing.lg },

  faqCard: { padding: 16 },
  faqCardOpen: { borderWidth: 1.5, borderColor: colors.accentBg },
  faqTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  faqQ: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary, flex: 1, lineHeight: 20 },
  faqA: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, lineHeight: 20, marginTop: 12 },
  faqLink: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary, marginTop: 10, textDecorationLine: 'underline' },

  contactCard: {
    backgroundColor: colors.accentBg, padding: 18, marginTop: spacing.xl,
  },
  contactTitle: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.accentFg },
  contactSub: { fontFamily: fonts.sans, fontSize: 14, color: 'rgba(245,240,232,0.7)', marginTop: 6, lineHeight: 21 },
  contactEmail: { fontFamily: fonts.sansSemiBold, color: colors.accentFg, textDecorationLine: 'underline' },
  })
}
