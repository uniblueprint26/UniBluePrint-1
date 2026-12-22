import { View, Text, StyleSheet } from 'react-native'
import { BadgeCheck } from 'lucide-react-native'
import { fonts, radius } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

// Small "✓ Verified" pill, shared across every place the app claims something
// is verified — Elevation coaches, Lifestyle partners, and anywhere else that
// makes the claim in copy. `verified` must be a real per-entity value sourced
// from coach_profiles.verified / partners.verified (see
// migration 20260926091500_verified_field.sql, not yet applied) — never
// assumed. The default is `false`: nothing has actually been vetted yet, so
// nothing gets the badge until the team explicitly sets that flag on a real
// row. ElevationScreen, CoachProfileScreen and PartnerCards all fetch that
// real column and pass it in explicitly; no caller should hand this a
// hardcoded `true`.
//
// `label` (default "Verified") lets a caller use the same pill for a
// differently-worded claim backed by its own real column — e.g.
// profiles.verified_student (RedemptionCodeSheet.jsx, showing the account
// holder is a "Verified Student") — without duplicating this component for
// what's otherwise identical markup/styling.

export default function VerifiedBadge({ verified = false, style, compact = false, label = 'Verified' }) {
  const { colors } = useTheme()
  if (!verified) return null
  const tint = colors.infoText
  return (
    <View style={[styles.badge, { backgroundColor: colors.infoTint }, compact && styles.badgeCompact, style]}>
      <BadgeCheck size={compact ? 11 : 13} color={tint} />
      <Text style={[styles.text, { color: tint }, compact && styles.textCompact]}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeCompact: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    gap: 3,
  },
  text: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.2,
  },
  textCompact: {
    fontSize: 11,
  },
})
