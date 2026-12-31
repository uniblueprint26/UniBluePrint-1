/**
 * MarketplaceScreen — entry point for the Ad Board's Marketplace section.
 * Two modes, each its own schema-driven board (see constants/marketplaceBoards.js):
 * Skills Marketplace (offer/find a skill) and Buy & Sell (items for sale/wanted).
 * Browsing, posting, filtering, and "mark sold" all reuse the same
 * BoardDetailScreen + PostFormModal engine Campus Connect and Course Connect
 * boards use — passed `registry: 'marketplace'` so it looks the key up in
 * marketplaceBoards.js instead, and skips the campus gate (this is
 * cross-Ireland, like Course Connect).
 */
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ChevronRight, Sparkles, ShoppingBag } from 'lucide-react-native'
import Card from '../components/ui/Card'
import AppHeader, { PageTitle } from '../components/ui/AppHeader'
import { fonts, spacing } from '../constants/theme'
import { useTheme } from '../context/ThemeContext'
import { useLightBackgroundStatusBar } from '../hooks/useStatusBarStyle'
import { MARKETPLACE_BOARDS } from '../constants/marketplaceBoards'
import { useSafeGoBack } from '../hooks/useSafeGoBack'

const ICONS = { skills: Sparkles, buysell: ShoppingBag }

export default function MarketplaceScreen({ navigation }) {
  const { colors } = useTheme()
  const styles = __gs_styles(colors)
  // Cream hero under the status bar — the global light icons are invisible
  // here without this (L3).
  useLightBackgroundStatusBar()
  const insets = useSafeAreaInsets()
  const safeGoBack = useSafeGoBack(navigation)

  return (
    <View style={styles.screen}>
      <AppHeader navigation={navigation} showBack />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: spacing.md, paddingBottom: insets.bottom + 40 }} showsVerticalScrollIndicator={false}>
        <PageTitle title="Marketplace" subtitle="Offer a skill, find one, or buy and sell with people across Ireland." />
        {MARKETPLACE_BOARDS.map(board => {
          const Icon = ICONS[board.key] || ShoppingBag
          return (
            <TouchableOpacity accessibilityRole="button"
              key={board.key}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('BoardDetail', { boardKey: board.key, registry: 'marketplace' })}
              style={{ marginBottom: spacing.md }}
            >
              <Card style={styles.modeCard}>
                <View style={[styles.modeIconWrap, { backgroundColor: board.color }]}>
                  <Icon size={22} color={colors.navy} strokeWidth={1.8} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modeTitle}>{board.title}</Text>
                  <Text style={styles.modeSub}>{board.tagline}</Text>
                </View>
                <ChevronRight size={18} color={colors.light} />
              </Card>
            </TouchableOpacity>
          )
        })}
      </ScrollView>
    </View>
  )
}

function __gs_styles(colors) {
  return StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },

  modeCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18 },
  modeIconWrap: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  modeTitle: { fontFamily: fonts.serif, fontSize: 18, color: colors.textPrimary },
  modeSub: { fontFamily: fonts.sans, fontSize: 12.5, color: colors.muted, marginTop: 4, lineHeight: 18 },
  })
}
