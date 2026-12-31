import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Camera, Play, Plus, SlidersHorizontal } from 'lucide-react-native'
import { fonts, smooth, shadows } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { AUDIENCES, AUDIENCE_ORDER } from '../../constants/pillars'
import Press from '../ui/Press'
import PersonPhoto from '../ui/PersonPhoto'
import IrishFlag from '../ui/IrishFlag'
import { tap } from '../../lib/haptics'

// Under the Home hero: who the feed is from, then the line to share something.
// Course Connect is always first and the default. Campus Connect is your own
// community (campus, trade or industry), so its words never assume college.
// Friends is mutual follows.

export function AudienceTabs({ value, onChange, onEdit }) {
  const { colors } = useTheme()
  return (
    <View style={[s.tabs, { borderBottomColor: colors.divider }]}>
      <View style={s.tabRow} accessibilityRole="tablist">
        {AUDIENCE_ORDER.map(key => {
          const on = value === key
          const a = AUDIENCES[key]
          const label = key === 'friends' ? 'Friends' : a.label
          return (
            <TouchableOpacity
              key={key}
              style={s.tab}
              activeOpacity={0.7}
              onPress={() => { if (!on) { tap(); onChange(key) } }}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={label}
            >
              <View style={s.tabInner}>
                {key === 'course' ? <IrishFlag size={12} /> : null}
                <Text
                  style={[s.tabText, { color: on ? colors.textPrimary : colors.textSecondary, fontFamily: on ? fonts.sansBold : fonts.sansSemiBold }]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                >
                  {label}
                </Text>
              </View>
              {on ? <View style={[s.underline, { backgroundColor: colors.textPrimary }]} /> : null}
            </TouchableOpacity>
          )
        })}
      </View>
      {onEdit ? (
        <TouchableOpacity
          style={s.edit}
          onPress={onEdit}
          activeOpacity={0.7}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Edit Home"
        >
          <SlidersHorizontal size={18} color={colors.textSecondary} strokeWidth={1.8} />
        </TouchableOpacity>
      ) : null}
    </View>
  )
}

export function ComposerBar({ onPress, initial, userId, label = 'Share something' }) {
  const { colors, isDark } = useTheme()
  return (
    <Press
      style={[
        s.comp, smooth,
        { backgroundColor: colors.surface, borderColor: isDark ? 'rgba(245,240,232,0.08)' : 'rgba(20,40,74,0.07)' },
        isDark ? null : shadows.card,
      ]}
      onPress={() => { tap(); onPress() }}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View style={[s.avatar, { backgroundColor: isDark ? '#24437A' : '#14284A' }]}>
        <Text style={s.avatarText}>{(initial || 'U').slice(0, 1).toUpperCase()}</Text>
        <PersonPhoto userId={userId} />
      </View>
      <Text style={[s.compText, { color: colors.textSecondary }]} numberOfLines={1}>{label}</Text>
      <View style={s.icons}>
        <Camera size={20} color={colors.textSecondary} strokeWidth={1.8} />
        <Play size={18} color={colors.textSecondary} strokeWidth={1.8} />
        <Plus size={20} color={colors.textSecondary} strokeWidth={1.8} />
      </View>
    </Press>
  )
}

const s = StyleSheet.create({
  tabs: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginTop: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  tabRow: { flex: 1, flexDirection: 'row' },
  tab: { minHeight: 44, justifyContent: 'center', marginRight: 20 },
  tabInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tabText: { fontSize: 13 },
  underline: { position: 'absolute', left: 0, right: 0, bottom: -StyleSheet.hairlineWidth, height: 2, borderRadius: 2 },
  edit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: -10 },
  comp: {
    marginHorizontal: 16, marginTop: 10, minHeight: 44, borderRadius: 14, borderWidth: 1,
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 8, paddingRight: 12,
  },
  avatar: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.sansBold, fontSize: 12, color: '#FFFFFF' },
  compText: { flex: 1, fontFamily: fonts.sans, fontSize: 14 },
  icons: { flexDirection: 'row', alignItems: 'center', gap: 14 },
})
