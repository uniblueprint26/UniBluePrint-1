/**
 * BudgetingScreen — UniBlueprint financial companion
 *
 * SUSI FIGURES: Rates are the published 2026/27 full-time undergraduate figures
 * from susi.ie. Thresholds adjust per additional dependant as listed per band.
 */

import { useState } from 'react'
import { ScrollView, View, Text, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native'
import AppHeader, { PageTitle } from '../components/ui/AppHeader'
import { useTheme } from '../context/ThemeContext'
import { budgetStyles } from '../components/budgeting/budgetStyles'
import BudgetTab from '../components/budgeting/BudgetTab'
import SUSITab from '../components/budgeting/SUSITab'
import InvestmentTab from '../components/budgeting/InvestmentTab'

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function BudgetingScreen({ navigation, route }) {
  const { colors } = useTheme()
  const styles = budgetStyles(colors)
  const [tab, setTab] = useState(route?.params?.tab || 'budget')

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AppHeader navigation={navigation} showBack />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <PageTitle title="Budgeting" />

        <View style={[styles.switchRow, { backgroundColor: colors.tabFill }]}>
          {[['budget', 'Budget'], ['susi', 'Grants'], ['invest', 'Investment']].map(([k, label]) => (
            <TouchableOpacity
              key={k}
              style={[styles.switchBtn, tab === k && { backgroundColor: colors.surface }]}
              onPress={() => setTab(k)}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityState={{ selected: tab === k }}
            >
              <Text style={[styles.switchText, { color: tab === k ? colors.textPrimary : colors.textSecondary }]} numberOfLines={1}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.content}>
          {tab === 'budget' && <BudgetTab navigation={navigation} />}
          {tab === 'susi'   && <SUSITab />}
          {tab === 'invest' && <InvestmentTab navigation={navigation} />}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

