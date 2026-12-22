import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ChevronRight, Store } from 'lucide-react-native'
import AppHeader, { PageTitle } from '../components/ui/AppHeader'
import PartnerFeedCard from '../components/feed/PartnerFeedCard'
import { STRIP_PARTNERS } from '../constants/exploreCatalog'
import { usePriorityEnabled } from '../hooks/useAppFlags'
import { fonts, spacing } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'

// One page for every UBP partner. Priority sits first, then the brand partners,
// then a way into the local business partners. This is where the menu's
// "Our partners" and the Home shortcut open.
export default function PartnersHubScreen({ navigation }) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const priorityOn = usePriorityEnabled()
  const list = STRIP_PARTNERS
    .filter(p => priorityOn || p.key !== 'priority')
    .slice()
    .sort((a, b) => (a.key === 'priority' ? -1 : b.key === 'priority' ? 1 : 0))

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader navigation={navigation} showBack />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }} showsVerticalScrollIndicator={false}>
        <PageTitle title="Our partners" subtitle="Brands and businesses working with UniBlueprint" />
        <View style={s.list}>
          {list.map(p => (
            <PartnerFeedCard
              key={p.key}
              partner={p}
              onPress={() => navigation.navigate(p.action.route, p.action.params)}
            />
          ))}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('LifestylePartners')}
            accessibilityRole="button"
            accessibilityLabel="Local business partners"
            style={[s.local, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <View style={[s.localIcon, { backgroundColor: colors.surfaceAlt }]}>
              <Store size={20} color={colors.textPrimary} strokeWidth={1.8} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.localTitle, { color: colors.textPrimary }]}>Local business partners</Text>
              <Text style={[s.localSub, { color: colors.textSecondary }]}>Food, fitness, beauty and more, with offers for members</Text>
            </View>
            <ChevronRight size={18} color={colors.textSecondary} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  )
}

const s = StyleSheet.create({
  list: { paddingHorizontal: spacing.md, paddingTop: 16, gap: 12 },
  local: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  localIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  localTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15 },
  localSub: { fontFamily: fonts.sans, fontSize: 12.5, marginTop: 2 },
})
