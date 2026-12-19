import { useState, useEffect } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { TrendingUp, TrendingDown, Wallet, Plus, ChevronRight, Save, Receipt } from 'lucide-react-native'
import Card from '../ui/Card'
import SectionHeader from '../ui/SectionHeader'
import { fonts, spacing, radius, shadows } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { formatNumber } from '../../utils/formatNumber'
import { useAuth } from '../../context/AuthContext'
import { useUserType } from '../../hooks/useUserType'
import { supabase } from '../../lib/supabase'
import { BUDGET_STORAGE_KEY_PREFIX, defaultIncomeForType, DEFAULT_EXPENSES, GOALS_SEEDED_KEY_PREFIX, DEFAULT_GOAL_SEEDS } from './budgetData'
import { LineItem, GoalCard, AddToGoalSheet, AddExpenseSheet, AddGoalSheet } from './budgetParts'
import { budgetStyles } from './budgetStyles'

// Simple ID generator for added rows (not Date.now, which breaks resume)
let nextId = 100

export default function BudgetTab({ navigation }) {
  const { colors, isDark } = useTheme()
  const styles = budgetStyles(colors)
  const { user } = useAuth()
  const { userType, loading: userTypeLoading, label: userTypeLabel } = useUserType()
  const [loaded, setLoaded]   = useState(false)
  const [period, setPeriod]   = useState('month')
  const [mode,   setMode]     = useState('both')
  // Tracks which user type the income categories below were last generated
  // for, so a change made in Settings (see Account Type there) regenerates
  // them, while an unchanged type never clobbers what's already been typed.
  const [appliedUserType, setAppliedUserType] = useState(null)

  const [income,   setIncome]   = useState(() => defaultIncomeForType(userType))
  const [expenses, setExpenses] = useState(DEFAULT_EXPENSES)

  // Goals — persisted to Supabase (budget_goals table, RLS scoped to the
  // owning user), not AsyncStorage, since they need to survive a reinstall
  // and follow the account rather than the device.
  const [goals,       setGoals]       = useState([])
  const [goalsLoaded,  setGoalsLoaded]  = useState(false)
  const [addToGoal,    setAddToGoal]    = useState(null)  // goal object, or null when closed
  const [addGoalOpen,  setAddGoalOpen]  = useState(false)
  const [addExpenseOpen, setAddExpenseOpen] = useState(false)

  // Load any previously saved budget the first time this tab mounts — keyed
  // per-user so a different account signing in on the same device never
  // loads (or later overwrites) someone else's income/expenses. Re-runs if
  // the signed-in user changes while this tab stays mounted.
  useEffect(() => {
    if (!user?.id) { setLoaded(false); return }
    let cancelled = false
    setLoaded(false)
    AsyncStorage.getItem(BUDGET_STORAGE_KEY_PREFIX + user.id).then(raw => {
      if (cancelled || !raw) { setLoaded(true); return }
      try {
        const saved = JSON.parse(raw)
        if (saved.period)    setPeriod(saved.period)
        if (saved.mode)      setMode(saved.mode)
        // saved.userType records which type the stored income categories
        // were generated for (older saves have no field — or the pre-user_type
        // "situation" one — and are treated as unset, below).
        if (saved.userType)  setAppliedUserType(saved.userType)
        if (saved.income)    setIncome(saved.income)
        if (saved.expenses)  setExpenses(saved.expenses)
        const maxId = Math.max(100, ...(saved.income || []).map(i => i.id), ...(saved.expenses || []).map(i => i.id))
        nextId = maxId
      } catch {
        // ignore corrupt/old-shape saved data, fall back to defaults
      }
      setLoaded(true)
    }).catch(() => setLoaded(true))
    return () => { cancelled = true }
  }, [user?.id])

  // Auto-save on every change, once the initial load has finished — this is
  // what "we track this, save anytime" means: there's no save button because
  // it's always saved.
  useEffect(() => {
    if (!loaded || !user?.id) return
    AsyncStorage.setItem(BUDGET_STORAGE_KEY_PREFIX + user.id, JSON.stringify({ period, mode, userType: appliedUserType, income, expenses })).catch(() => {})
  }, [loaded, user?.id, period, mode, appliedUserType, income, expenses])

  // Keep income categories in step with the account-wide user type (Student /
  // Apprentice / Gap Year / Worker — changed only in Settings > Account
  // Type, see useUserType()). Regenerates just the template rows (ids 1-9)
  // when the type actually changes, leaving any income source the person
  // added themselves (ids 100+, via "Add Income Source") untouched.
  useEffect(() => {
    if (!loaded || userTypeLoading) return
    if (appliedUserType === userType) return
    setIncome(prev => {
      const custom = prev.filter(i => i.id >= 100)
      return [...defaultIncomeForType(userType), ...custom]
    })
    setAppliedUserType(userType)
  }, [loaded, userTypeLoading, userType, appliedUserType])

  // Load goals from Supabase, seeding the two defaults once for a brand new
  // user with nothing on file yet.
  useEffect(() => {
    let cancelled = false
    async function loadGoals() {
      if (!user?.id) { if (!cancelled) { setGoals([]); setGoalsLoaded(true) }; return }
      const { data, error } = await supabase
        .from('budget_goals').select('*').eq('user_id', user.id).order('created_at', { ascending: true })
      if (cancelled) return
      if (error) { setGoals([]); setGoalsLoaded(true); return }
      if (data && data.length > 0) { setGoals(data); setGoalsLoaded(true); return }

      const seededKey = `${GOALS_SEEDED_KEY_PREFIX}${user.id}`
      const alreadySeeded = await AsyncStorage.getItem(seededKey).catch(() => null)
      if (alreadySeeded) { setGoals([]); setGoalsLoaded(true); return }
      const { data: inserted, error: seedError } = await supabase
        .from('budget_goals')
        .insert(DEFAULT_GOAL_SEEDS.map(g => ({ ...g, user_id: user.id })))
        .select()
      // Only remember "seeded" once the insert actually succeeded — an RLS
      // or network hiccup here must not permanently skip seeding for a
      // student who genuinely has no goals yet.
      if (!seedError) await AsyncStorage.setItem(seededKey, '1').catch(() => {})
      if (!cancelled) { setGoals(inserted || []); setGoalsLoaded(true) }
    }
    loadGoals()
    return () => { cancelled = true }
  }, [user?.id])

  async function createGoal({ name, target_amount, deadline, icon }) {
    const { data, error } = await supabase
      .from('budget_goals')
      .insert({ user_id: user.id, name, target_amount, deadline, icon })
      .select().single()
    if (!error && data) {
      setGoals(prev => [...prev, data])
      setAddGoalOpen(false)
    }
    return { error }
  }

  function confirmRemoveGoal(goal) {
    Alert.alert('Remove this goal?', `This deletes "${goal.name}" and its progress. This can't be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive', onPress: async () => {
          const { error } = await supabase.from('budget_goals').delete().eq('id', goal.id)
          if (!error) setGoals(prev => prev.filter(g => g.id !== goal.id))
        },
      },
    ])
  }

  function handleContributionAdded(updatedGoal) {
    setGoals(prev => prev.map(g => g.id === updatedGoal.id ? updatedGoal : g))
    setAddToGoal(null)
  }

  // Total saved toward goals so far — money already committed isn't
  // "available" any more, so it comes off the balance below.
  const totalGoalContributions = goals.reduce((s, g) => s + (parseFloat(g.current_amount) || 0), 0)

  function goToAccountType() {
    // Budgeting is nested inside the Home stack — hop up to the tab
    // navigator to reach Profile's Account Type setting.
    navigation?.getParent()?.navigate('Profile', { screen: 'ProfileMain' })
  }

  const totalIncome   = income.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0)
  const totalExpenses = expenses.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0)
  // Money already put toward a savings goal isn't available to spend any
  // more, so it comes off the balance — this is what "subtracted from
  // available balance" means for the Add to Goal flow.
  const balance       = totalIncome - totalExpenses - totalGoalContributions
  const hasAnyData    = totalIncome > 0 || totalExpenses > 0

  const periodLabels = { week: 'Weekly', month: 'Monthly', term: 'Per Term' }

  function updateAmount(list, setList, id, val) {
    setList(list.map(item => item.id === id ? { ...item, amount: val } : item))
  }

  function addIncome() {
    nextId++
    setIncome([...income, { id: nextId, label: 'Other income', amount: '' }])
  }

  // Adds to the matching category line, or starts a new line for a new name.
  function addExpenseEntry(label, value) {
    const key = label.toLowerCase()
    const hit = expenses.find(e => e.label.toLowerCase() === key)
    if (hit) {
      const sum = (parseFloat(hit.amount) || 0) + value
      setExpenses(expenses.map(e => e.id === hit.id ? { ...e, amount: String(Math.round(sum * 100) / 100) } : e))
    } else {
      nextId++
      setExpenses([...expenses, { id: nextId, label, amount: String(value) }])
    }
    setAddExpenseOpen(false)
  }
  function addExpense() { setAddExpenseOpen(true) }

  function removeIncome(id)  { setIncome(income.filter(i => i.id !== id)) }
  function removeExpense(id) { setExpenses(expenses.filter(i => i.id !== id)) }

  const balanceColor = balance > 0
    ? colors.success
    : balance < 0
      ? colors.destructive
      : colors.muted

  const barPalette = isDark
    ? ['#F5F0E8', '#8FB0E8', '#B7A3F0', '#F2A584', '#7DD3CB', '#9CA3AF']
    : ['#1E3A5F', '#5B7DB8', '#7B61C4', '#C96A42', '#4FA3AC', '#8A8F98']
  const spendRows = expenses
    .map(e => ({ id: e.id, label: e.label, value: parseFloat(e.amount) || 0 }))
    .filter(e => e.value > 0)
    .sort((a, b) => b.value - a.value)
  const periodWord = period === 'week' ? 'this week' : period === 'month' ? 'this month' : 'this term'
  const bigBalanceColor = balance < 0 ? colors.destructive : colors.goldText

  return (
    <View>
      {/* Balance first, as a big number. All the other numbers sit just below. */}
      <Text style={[styles.bigLabel, { color: colors.textSecondary }]}>{`BALANCE ${periodWord.toUpperCase()}`}</Text>
      <Text style={[styles.bigNumber, { color: bigBalanceColor }]} accessibilityLabel={`Balance ${periodWord}, ${balance < 0 ? 'minus ' : ''}${Math.abs(Math.round(balance))} euro`} adjustsFontSizeToFit numberOfLines={1}>
        {balance < 0 ? '-' : ''}€{formatNumber(Math.abs(Math.round(balance)))}
      </Text>
      <Text style={[styles.bigSub, { color: colors.textSecondary }]}>
        €{formatNumber(Math.round(totalIncome))} in, €{formatNumber(Math.round(totalExpenses))} out{totalGoalContributions > 0 ? `, €${formatNumber(Math.round(totalGoalContributions))} put toward goals` : ''}
      </Text>

      {spendRows.length > 0 && (
        <View style={{ marginTop: spacing.lg }}>
          <View style={styles.spendBar} accessibilityLabel="Where your spending went">
            {spendRows.map((r, n) => (
              <View key={r.id} style={{ flex: r.value, backgroundColor: barPalette[n % barPalette.length], marginLeft: n === 0 ? 0 : 2 }} />
            ))}
          </View>
          <Card style={[styles.entriesCard, { marginTop: spacing.md }]}>
            {spendRows.map((r, n) => (
              <View key={r.id} style={[styles.spendRow, n < spendRows.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]}>
                <View style={[styles.spendDot, { backgroundColor: barPalette[n % barPalette.length] }]} />
                <Text style={[styles.spendLabel, { color: colors.textPrimary }]} numberOfLines={1}>{r.label}</Text>
                <Text style={[styles.spendValue, { color: colors.textPrimary }]}>€{formatNumber(Math.round(r.value))}</Text>
              </View>
            ))}
          </Card>
        </View>
      )}

      <TouchableOpacity style={styles.addExpenseBig} activeOpacity={0.85} onPress={addExpense} accessibilityRole="button" accessibilityLabel="Add expense">
        <Plus size={18} color={colors.accentFg} />
        <Text style={styles.addExpenseBigText}>Add expense</Text>
      </TouchableOpacity>

      {/* Account type — the income categories below are tailored to this.
          Changed in Settings (Profile > Account Type), not here, so it
          stays the same single, reusable concept every screen reads. */}
      <TouchableOpacity accessibilityRole="button" style={[styles.userTypeRow, { marginTop: spacing.xl }]} activeOpacity={0.8} onPress={goToAccountType}>
        <View style={{ flex: 1 }}>
          <Text style={styles.userTypeLabel}>Your account type</Text>
          <Text style={styles.userTypeValue}>{userTypeLabel}</Text>
        </View>
        <Text style={styles.userTypeChange}>Change in Settings</Text>
        <ChevronRight size={14} color={colors.light} />
      </TouchableOpacity>

      {/* Period selector */}
      <View style={[styles.segmentRow, { marginTop: spacing.md }]}>
        {[['week','This Week'], ['month','This Month'], ['term','This Term']].map(([k, label]) => (
          <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: period === k }}
            key={k}
            style={[styles.segChip, period === k && styles.segChipActive]}
            onPress={() => setPeriod(k)}
            activeOpacity={0.8}
          >
            <Text style={[styles.segChipText, period === k && styles.segChipTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Mode filter */}
      <View style={[styles.segmentRow, { marginTop: 8 }]}>
        {[['both','Both'], ['saving','Saving'], ['spending','Spending']].map(([k, label]) => (
          <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: mode === k }}
            key={k}
            style={[styles.modeChip, mode === k && styles.modeChipActive]}
            onPress={() => setMode(k)}
            activeOpacity={0.8}
          >
            <Text style={[styles.modeChipText, mode === k && styles.modeChipTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Mini dashboard */}
      <View style={styles.dashboard}>
        <View style={styles.dashItem}>
          <Text style={styles.dashLabel}>Income</Text>
          <Text style={[styles.dashValue, { color: colors.success }]}>
            €{formatNumber(totalIncome, { decimals: 2 })}
          </Text>
          <Text style={styles.dashPeriod}>{periodLabels[period]}</Text>
        </View>
        <View style={styles.dashDivider} />
        <View style={styles.dashItem}>
          <Text style={styles.dashLabel}>Expenses</Text>
          <Text style={[styles.dashValue, { color: colors.textPrimary }]}>
            €{formatNumber(totalExpenses, { decimals: 2 })}
          </Text>
          <Text style={styles.dashPeriod}>{periodLabels[period]}</Text>
        </View>
        <View style={styles.dashDivider} />
        <View style={styles.dashItem}>
          <Text style={styles.dashLabel}>Balance</Text>
          <Text style={[styles.dashValue, { color: balanceColor }]}>
            {balance < 0 ? '-' : ''}€{formatNumber(Math.abs(balance), { decimals: 2 })}
          </Text>
          <Text style={styles.dashPeriod}>{periodLabels[period]}</Text>
        </View>
      </View>

      {/* Empty state */}
      {!hasAnyData && (
        <Card style={styles.emptyState}>
          <Wallet size={40} color={colors.muted} />
          <Text style={styles.emptyTitle}>Your financial picture starts here.</Text>
          <Text style={styles.emptySub}>
            Enter your income and expenses below. Your balance updates live as you type, no submit button needed.
          </Text>
        </Card>
      )}

      {/* Income section */}
      {(mode === 'both' || mode === 'saving') && (
        <View style={styles.entriesSection}>
          <View style={styles.entriesHeader}>
            <TrendingUp size={16} color={colors.success} />
            <Text style={styles.entriesTitle}>Income</Text>
            <Text style={styles.entriesTotalLabel}>€{formatNumber(totalIncome, { decimals: 2 })}</Text>
          </View>
          <Card style={styles.entriesCard}>
            {income.map((item, i) => (
              <View key={item.id}>
                <LineItem
                  item={item}
                  onChangeAmount={(id, val) => updateAmount(income, setIncome, id, val)}
                  onRemove={income.length > 1 ? removeIncome : null}
                  tint={colors.success}
                />
                {i < income.length - 1 && <View style={styles.lineItemDivider} />}
              </View>
            ))}
          </Card>
          <TouchableOpacity accessibilityRole="button" style={styles.addRowBtn} onPress={addIncome} activeOpacity={0.8}>
            <Plus size={14} color={colors.textPrimary} />
            <Text style={styles.addRowBtnText}>Add Income Source</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Expenses section */}
      {(mode === 'both' || mode === 'spending') && (
        <View style={styles.entriesSection}>
          <View style={styles.entriesHeader}>
            <TrendingDown size={16} color={colors.textPrimary} />
            <Text style={styles.entriesTitle}>Expenses</Text>
            <Text style={styles.entriesTotalLabel}>€{formatNumber(totalExpenses, { decimals: 2 })}</Text>
          </View>
          <Card style={styles.entriesCard}>
            {expenses.map((item, i) => (
              <View key={item.id}>
                <LineItem
                  item={item}
                  onChangeAmount={(id, val) => updateAmount(expenses, setExpenses, id, val)}
                  onRemove={expenses.length > 1 ? removeExpense : null}
                  tint={colors.textPrimary}
                />
                {i < expenses.length - 1 && <View style={styles.lineItemDivider} />}
              </View>
            ))}
          </Card>
          <TouchableOpacity accessibilityRole="button" style={styles.addRowBtn} onPress={addExpense} activeOpacity={0.8}>
            <Plus size={14} color={colors.textPrimary} />
            <Text style={styles.addRowBtnText}>Add Expense</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Tracking note — this is the "we track this, save anytime" line: there's
          no save button because everything above is auto-saved on your device
          as you type, and will still be here next time you open the app. */}
      <View style={styles.trackingNote}>
        <Save size={13} color={colors.muted} />
        <Text style={styles.trackingNoteText}>
          We track this for you as you go. Come back anytime and your numbers will still be here.
        </Text>
      </View>

      {/* Split the bill: opens the tracker for shared bills and subscriptions */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => navigation?.navigate('SplitBill')}
        accessibilityRole="button"
        accessibilityLabel="Split the bill. Share a bill or subscription with friends."
        style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: spacing.xl, padding: 16, borderRadius: radius.card, backgroundColor: colors.surface, ...shadows.card }}
      >
        <View style={{ width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceAlt }}>
          <Receipt size={20} color={colors.textPrimary} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15.5, color: colors.textPrimary }}>Split the bill</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary, marginTop: 2 }}>Share a bill or subscription with friends. Tracking only.</Text>
        </View>
        <ChevronRight size={18} color={colors.textSecondary} />
      </TouchableOpacity>

      {/* Goals */}
      <SectionHeader eyebrow="Goals" title="Track Your Progress" style={{ marginTop: spacing.xl }} />
      {!goalsLoaded ? (
        <ActivityIndicator size="small" color={colors.textPrimary} style={{ marginTop: spacing.md }} />
      ) : (
        <View style={{ gap: 12 }}>
          {goals.map(g => (
            <GoalCard key={g.id} goal={g} onAddPress={setAddToGoal} onRemove={confirmRemoveGoal} />
          ))}
        </View>
      )}
      <TouchableOpacity accessibilityRole="button" style={styles.addRowBtn} onPress={() => setAddGoalOpen(true)} activeOpacity={0.8}>
        <Plus size={14} color={colors.textPrimary} />
        <Text style={styles.addRowBtnText}>Add Goal</Text>
      </TouchableOpacity>

      <AddToGoalSheet
        visible={!!addToGoal}
        goal={addToGoal}
        onClose={() => setAddToGoal(null)}
        onAdded={handleContributionAdded}
      />
      <AddExpenseSheet
        visible={addExpenseOpen}
        onClose={() => setAddExpenseOpen(false)}
        categories={[...new Set([...DEFAULT_EXPENSES.map(e => e.label), ...expenses.map(e => e.label)])]}
        onAdd={addExpenseEntry}
      />
      <AddGoalSheet
        visible={addGoalOpen}
        onClose={() => setAddGoalOpen(false)}
        onCreate={createGoal}
      />

      {/* Money tip */}
      <Card style={styles.tipCard}>
        <Text style={styles.tipEyebrow}>MONEY TIP</Text>
        <Text style={styles.tipText}>
          The 50/30/20 rule: 50% of income on needs, 30% on wants, 20% on savings. Adjust the split to fit your actual situation, there is no one-size-fits-all.
        </Text>
      </Card>
    </View>
  )
}

