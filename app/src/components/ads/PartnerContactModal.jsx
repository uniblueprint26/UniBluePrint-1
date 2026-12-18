/**
 * PartnerContactModal — the Ad Board's branded contact card.
 *
 * Replaces the bare system Alert.alert() popup that used to show a partner's
 * contact options when a curated Ad Board listing (see data/adBoardAds.js)
 * had no direct booking link. That system alert rendered with the device's
 * generic styling — no UBP branding, no icons, no layout — and looked broken
 * next to the rest of the app. This is the same information (brand, what
 * they offer, how to reach them), in a centered, dismissible, on-brand card.
 *
 * GDPR fix (task #94): this used to read `ad.contact` straight off the
 * static CURATED_ADS array. Real contact info now lives in the
 * backend-only lifestyle_partner_contact_details table; this fetches it
 * live via hooks/usePartnerContact.js, keyed by `ad.partnerSlug`, only
 * while the modal is actually open. That fetch also carries the Lifestyle
 * Blueprint claim gate (get_lifestyle_partner_contact() in
 * supabase/migrations/20261012181500_lifestyle_partner_contact_details.sql):
 * a Free-tier user looking at a non-Mental-Health partner gets
 * requiresPro back instead of the real contact info, shown here as the
 * shared ProUpgradeGate card.
 *
 * Used for every CURATED_ADS partner uniformly, including ones that
 * genuinely have no contact info on file yet (hasContact: false — real
 * data, not a bug): those get a clear "coming soon" state plus a fallback
 * to message the UniBlueprint team, rather than an empty or missing card.
 */
import { Modal, Pressable, View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native'
import { X, MessageCircle, AtSign, Globe, Mail, Clock, Megaphone, ChevronRight } from 'lucide-react-native'
import { fonts, spacing, radius, shadows } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { CATEGORY } from '../../data/adBoardAds'
import { usePartnerContact } from '../../hooks/usePartnerContact'
import ProUpgradeGate from '../ui/ProUpgradeGate'
import { useComingSoonEnabled } from '../../constants/comingSoon'


// One row per contact channel this partner has on file, built from the
// fetched { email, phone, instagramHandle, tiktokHandle, websiteUrl } shape
// usePartnerContact returns (see that hook) — never from a local object.
function buildContactMethods(contact) {
  if (!contact) return []
  const methods = []
  if (contact.phone) {
    methods.push({
      key: 'phone',
      Icon: MessageCircle,
      label: 'WhatsApp',
      value: contact.phone,
      onPress: () => Linking.openURL(`https://wa.me/${contact.phone.replace(/[^\d]/g, '')}`),
    })
  }
  if (contact.instagramHandle) {
    methods.push({
      key: 'instagram',
      Icon: AtSign,
      label: 'Instagram',
      value: `@${contact.instagramHandle}`,
      onPress: () => Linking.openURL(`https://instagram.com/${contact.instagramHandle}`),
    })
  }
  if (contact.tiktokHandle) {
    methods.push({
      key: 'tiktok',
      Icon: AtSign,
      label: 'TikTok',
      value: `@${contact.tiktokHandle}`,
      onPress: () => Linking.openURL(`https://www.tiktok.com/@${contact.tiktokHandle}`),
    })
  }
  if (contact.websiteUrl) {
    methods.push({
      key: 'website',
      Icon: Globe,
      label: 'Website',
      value: contact.websiteUrl.replace(/^https?:\/\//, ''),
      onPress: () => Linking.openURL(contact.websiteUrl),
    })
  }
  if (contact.email) {
    methods.push({
      key: 'email',
      Icon: Mail,
      label: 'Email',
      value: contact.email,
      onPress: () => Linking.openURL(`mailto:${contact.email}`),
    })
  }
  return methods
}

export default function PartnerContactModal({ ad, visible, onClose }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  const comingSoonOn = useComingSoonEnabled()
  const { contact: fetchedContact, requiresPro } = usePartnerContact(ad?.partnerSlug, { enabled: visible && !!ad?.hasContact })
  if (!ad) return null

  const name = ad.brand || ad.title
  const cat = ad.category ? CATEGORY[ad.category] : null
  const methods = buildContactMethods(fetchedContact)
  const hasContact = methods.length > 0

  const messageTeam = () => {
    Linking.openURL(
      'mailto:uniblueprintoperations@gmail.com?subject=' + encodeURIComponent('Interested in: ' + name),
    )
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" style={styles.backdrop} onPress={onClose}>
        <Pressable accessible={false} style={styles.card} onPress={e => e.stopPropagation?.()}>
          <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.closeBtn}
            onPress={onClose}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <X size={16} color={colors.muted} />
          </TouchableOpacity>

          <View style={styles.headerRow}>
            <View style={[styles.logo, { backgroundColor: cat?.bg || colors.cream }]}>
              {cat ? <cat.Icon size={24} color={cat.color} strokeWidth={1.8} /> : <Megaphone size={24} color={colors.navy} strokeWidth={1.8} />}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.brand} numberOfLines={2}>{name}</Text>
              {!!ad.title && ad.title !== name && (
                <Text style={styles.title} numberOfLines={2}>{ad.title}</Text>
              )}
            </View>
          </View>

          <View style={styles.rule} />

          {!!ad.description && (
            <Text style={styles.description}>{ad.description}</Text>
          )}

          {requiresPro ? (
            <ProUpgradeGate
              variant="inline"
              title="Contact details are a Pro feature"
              message={`Pro unlocks the contact details needed to get in touch with ${name}. Mental Health & Wellbeing partners stay free for everyone.`}
              style={{ marginTop: 16, marginHorizontal: 0 }}
            />
          ) : hasContact ? (
            <View style={styles.contactSection}>
              <Text style={styles.sectionLabel}>GET IN TOUCH</Text>
              <View style={styles.methodList}>
                {methods.map(m => (
                  <TouchableOpacity accessibilityRole="button"
                    key={m.key}
                    style={styles.methodRow}
                    activeOpacity={0.75}
                    onPress={m.onPress}
                  >
                    <View style={styles.methodIconWrap}>
                      <m.Icon size={15} color={colors.textPrimary} strokeWidth={1.8} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.methodLabel}>{m.label}</Text>
                      <Text style={styles.methodValue} numberOfLines={1}>{m.value}</Text>
                    </View>
                    <ChevronRight size={14} color={colors.light} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconWrap}>
                <Clock size={18} color={colors.light} strokeWidth={1.8} />
              </View>
              <Text style={styles.emptyTitle}>{comingSoonOn ? 'Contact details coming soon' : `Contact ${name}`}</Text>
              <Text style={styles.emptyBody}>
                {comingSoonOn
                  ? `${name} hasn't added a direct contact yet. Message the UniBlueprint team and we'll connect you.`
                  : `Message the UniBlueprint team and we'll connect you with ${name}.`}
              </Text>
              <TouchableOpacity accessibilityRole="button" style={styles.teamBtn} activeOpacity={0.85} onPress={messageTeam}>
                <Mail size={14} color={colors.accentFg} strokeWidth={2} />
                <Text style={styles.teamBtnText}>Message the UniBlueprint team</Text>
              </TouchableOpacity>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  )
}

function __gs_styles(colors) {
  return StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(30,58,95,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 20,
    ...shadows.elevated,
  },
  closeBtn: {
    position: 'absolute', top: 14, right: 14, zIndex: 1,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center',
  },

  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: 30 },
  logo: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  brand: { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary, lineHeight: 24 },
  title: { fontFamily: fonts.sans, fontSize: 12.5, color: colors.muted, marginTop: 3, lineHeight: 17 },

  rule: { width: 34, height: 2, backgroundColor: colors.border, borderRadius: 1, marginTop: 16, marginBottom: 14 },

  description: { fontFamily: fonts.sans, fontSize: 13, color: colors.textPrimary, lineHeight: 19 },

  contactSection: { marginTop: 18 },
  sectionLabel: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, letterSpacing: 0.8 },
  methodList: { marginTop: 10, gap: 8 },
  methodRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surfaceAlt, borderRadius: radius.button,
    paddingHorizontal: 12, paddingVertical: 10,
  },
  methodIconWrap: {
    width: 30, height: 30, borderRadius: 9,
    backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(30,58,95,0.08)',
  },
  methodLabel: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.4 },
  methodValue: { fontFamily: fonts.sansMedium, fontSize: 13.5, color: colors.textPrimary, marginTop: 1 },

  emptyState: { marginTop: 18, alignItems: 'center', paddingVertical: 6 },
  emptyIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.textPrimary, marginTop: 10 },
  emptyBody: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 6, lineHeight: 17, paddingHorizontal: 6 },
  teamBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
    backgroundColor: colors.accentBg, borderRadius: radius.button,
    paddingHorizontal: 16, paddingVertical: 11, marginTop: 16, alignSelf: 'stretch',
  },
  teamBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: colors.accentFg },
  })
}
