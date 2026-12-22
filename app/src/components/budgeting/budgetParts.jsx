import DragSheet from '../ui/DragSheet'
import { useState, useEffect } from 'react'
import { ScrollView, View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Linking, Modal, ActivityIndicator } from 'react-native'
import { Target, Plus, Minus, ChevronDown, ChevronUp, ExternalLink, CheckCircle, X } from 'lucide-react-native'
import Card from '../ui/Card'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { formatNumber } from '../../utils/formatNumber'
import { supabase } from '../../lib/supabase'
import { GOAL_ICONS, GOAL_ICON_KEYS } from './budgetData'
import { budgetStyles, budgetSheetStyles } from './budgetStyles'

export function SchemeCard({ item }) {
  const { colors } = useTheme()
  const styles = budgetStyles(colors)
  const [open, setOpen] = useState(false)
  const hasGuide = !!(item.howto?.length || item.good?.length)
  const Label = ({ children }) => (
    <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.muted, marginTop: 16, marginBottom: 6 }}>{children}</Text>
  )
  const line = { fontFamily: fonts.sans, fontSize: 13.5, color: colors.textPrimary, lineHeight: 20 }
  return (
    <Card style={styles.schemeCard}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={item.name}
        activeOpacity={hasGuide ? 0.8 : 1}
        onPress={() => hasGuide && setOpen(o => !o)}
      >
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.schemeName}>{item.name}</Text>
            <Text style={styles.schemeForWho}>{item.forWho}</Text>
          </View>
          {hasGuide && (open
            ? <ChevronUp size={18} color={colors.muted} style={{ marginTop: 2 }} />
            : <ChevronDown size={18} color={colors.muted} style={{ marginTop: 2 }} />)}
        </View>
        <Text style={styles.schemeDesc}>{item.description}</Text>
        {hasGuide && !open && <Text style={[styles.schemeLinkText, { marginTop: 10 }]}>How to apply</Text>}
      </TouchableOpacity>
      {open && (
        <View>
          {!!item.howto?.length && (
            <>
              <Label>How to apply</Label>
              {item.howto.map((t, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 8, marginBottom: 4 }}>
                  <Text style={[line, { width: 18, color: colors.muted }]}>{i + 1}.</Text>
                  <Text style={[line, { flex: 1 }]}>{t}</Text>
                </View>
              ))}
            </>
          )}
          {!!item.good?.length && (
            <>
              <Label>Good to know</Label>
              {item.good.map((t, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 8, marginBottom: 4 }}>
                  <Text style={[line, { width: 18, color: colors.muted }]}>•</Text>
                  <Text style={[line, { flex: 1 }]}>{t}</Text>
                </View>
              ))}
            </>
          )}
        </View>
      )}
      <TouchableOpacity accessibilityRole="button"
        style={styles.schemeLinkRow}
        activeOpacity={0.7}
        onPress={() => Linking.openURL(item.url || `https://${item.link}`)}
      >
        <Text style={styles.schemeLinkText}>{item.link}</Text>
        <ExternalLink size={12} color={colors.textPrimary} />
      </TouchableOpacity>
    </Card>
  )
}

// ─── Line Item (editable row for income / expense entries) ───────────────────
export function LineItem({ item, onChangeAmount, onRemove, tint }) {
  const { colors } = useTheme()
  const styles = budgetStyles(colors)
  return (
    <View style={styles.lineItem}>
      <View style={[styles.lineItemDot, { backgroundColor: tint }]} />
      <Text style={styles.lineItemLabel} numberOfLines={1}>{item.label}</Text>
      <View style={styles.lineItemAmountCol}>
        <Text style={styles.lineItemCurrency}>€</Text>
        <TextInput
          style={styles.lineItemAmount}
          value={item.amount}
          onChangeText={val => onChangeAmount(item.id, val.replace(/[^0-9.]/g, ''))}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={colors.light}
        />
      </View>
      {onRemove && (
        <TouchableOpacity
          onPress={() => onRemove(item.id)}
          hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${item.label}`}
        >
          <Minus size={14} color={colors.light} />
        </TouchableOpacity>
      )}
    </View>
  )
}

// ─── Goal Card — Supabase-backed savings goal. Progress bar (current vs
// target), an "Add to [Goal]" button that opens a bottom sheet, and a
// celebration state (green card, CheckCircle, "Goal reached") once the
// target is met. ─────────────────────────────────────────────────────────
export function GoalCard({ goal, onAddPress, onRemove }) {
  const { colors } = useTheme()
  const styles = budgetStyles(colors)
  const target  = parseFloat(goal.target_amount)  || 0
  const current = parseFloat(goal.current_amount) || 0
  const pct     = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0
  const reached = target > 0 && current >= target
  const GoalIcon = GOAL_ICONS[goal.icon] || Target

  return (
    <Card style={[styles.goalCard, reached && styles.goalCardReached]}>
      <View style={styles.goalHeader}>
        {reached
          ? <CheckCircle size={18} color={colors.success} style={{ flexShrink: 0 }} />
          : <GoalIcon size={16} color={colors.textPrimary} style={{ flexShrink: 0 }} />}
        <Text style={styles.goalLabel} numberOfLines={1}>{goal.name}</Text>
        {reached && (
          <View style={styles.goalDoneBadge}>
            <Text style={styles.goalDoneText}>Goal reached</Text>
          </View>
        )}
        <TouchableOpacity
          onPress={() => onRemove(goal)}
          hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
          accessibilityRole="button"
          accessibilityLabel={`Remove goal ${goal.name}`}
        >
          <Minus size={14} color={colors.light} />
        </TouchableOpacity>
      </View>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, {
          width: `${pct}%`,
          backgroundColor: reached ? colors.success : colors.accentBg,
        }]} />
      </View>
      <View style={styles.goalAmountsRow}>
        <Text style={styles.goalPct}>€{formatNumber(current, { decimals: 0 })} of €{formatNumber(target, { decimals: 0 })}</Text>
        <Text style={styles.goalPct}>{pct}%</Text>
      </View>
      {!!goal.deadline && <Text style={styles.goalDeadline}>By {new Date(goal.deadline).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>}

      <TouchableOpacity accessibilityRole="button"
        style={[styles.addToGoalBtn, reached && styles.addToGoalBtnReached]}
        activeOpacity={0.8}
        onPress={() => onAddPress(goal)}
      >
        <Plus size={14} color={reached ? colors.success : colors.accentFg} />
        <Text style={[styles.addToGoalBtnText, reached && { color: colors.success }]}>Add to {goal.name}</Text>
      </TouchableOpacity>
    </Card>
  )
}

// ─── Add to Goal — bottom sheet to enter a contribution amount. Calls the
// add_to_budget_goal RPC, which atomically increments current_amount
// server-side and, from the caller's point of view, moves that amount out
// of "available balance" (see BudgetTab's balance calc). ──────────────────
export function AddToGoalSheet({ visible, goal, onClose, onAdded }) {
  const { colors } = useTheme()
  const sheet = budgetSheetStyles(colors)
  const styles = budgetStyles(colors)
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')

  useEffect(() => { if (visible) { setAmount(''); setError('') } }, [visible])

  async function submit() {
    const val = parseFloat(amount)
    if (!val || val <= 0) { setError('Enter an amount greater than €0.'); return }
    setSaving(true)
    setError('')
    const { data, error: rpcError } = await supabase.rpc('add_to_budget_goal', {
      p_goal_id: goal.id, p_amount: val,
    })
    setSaving(false)
    if (rpcError) { setError('Could not add to this goal. Please try again.'); return }
    onAdded(data)
  }

  if (!goal) return null

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={sheet.backdrop}>
        <DragSheet onClose={onClose} style={sheet.sheet}>
          <View style={sheet.headerRow}>
            <Text style={sheet.title}>Add to {goal.name}</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }} accessibilityRole="button" accessibilityLabel="Close">
              <X size={18} color={colors.muted} />
            </TouchableOpacity>
          </View>
          <Text style={sheet.label}>Amount to add</Text>
          <View style={[styles.lineItemInput, sheet.amountInput]}>
            <Text style={[styles.lineItemCurrency, { fontSize: 20 }]}>€</Text>
            <TextInput
              style={[styles.lineItemAmount, { fontSize: 22 }]}
              value={amount}
              onChangeText={v => setAmount(v.replace(/[^0-9.]/g, ''))}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={colors.light}
              autoFocus
            />
          </View>
          <Text style={sheet.hint}>This is added to your goal and taken off your available balance above.</Text>
          {!!error && <Text style={sheet.error}>{error}</Text>}
          <TouchableOpacity accessibilityRole="button" style={[sheet.submitBtn, saving && { opacity: 0.7 }]} activeOpacity={0.8} onPress={submit} disabled={saving}>
            {saving ? <ActivityIndicator color={colors.accentFg} /> : <Text style={sheet.submitBtnText}>Add to Goal</Text>}
          </TouchableOpacity>
        </DragSheet>
      </KeyboardAvoidingView>
    </Modal>
  )
}

// ─── Add Expense: an inline bottom sheet. Pick a category (or write your
// own), enter the amount, and it is added to that line in the list below. ────
export function AddExpenseSheet({ visible, onClose, categories, onAdd }) {
  const { colors } = useTheme()
  const sheet = budgetSheetStyles(colors)
  const styles = budgetStyles(colors)
  const [label,  setLabel]  = useState('')
  const [amount, setAmount] = useState('')
  const [error,  setError]  = useState('')

  useEffect(() => { if (visible) { setLabel(''); setAmount(''); setError('') } }, [visible])

  function submit() {
    const val = parseFloat(amount)
    if (!label.trim()) { setError('Pick a category or write one.'); return }
    if (!val || val <= 0) { setError('Enter an amount greater than €0.'); return }
    onAdd(label.trim(), val)
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={sheet.backdrop}>
        <DragSheet onClose={onClose} style={sheet.sheet}>
          <View style={sheet.headerRow}>
            <Text style={sheet.title}>Add expense</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }} accessibilityRole="button" accessibilityLabel="Close">
              <X size={18} color={colors.muted} />
            </TouchableOpacity>
          </View>
          <Text style={sheet.label}>Category</Text>
          <View style={sheet.chipRow}>
            {categories.map(c => {
              const on = label === c
              return (
                <TouchableOpacity
                  key={c}
                  style={[sheet.chip, on && sheet.chipActive]}
                  activeOpacity={0.8}
                  onPress={() => setLabel(c)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                >
                  <Text style={[sheet.chipText, on && sheet.chipTextActive]}>{c}</Text>
                </TouchableOpacity>
              )
            })}
          </View>
          <TextInput
            style={[sheet.input, { marginTop: 12 }]}
            value={label}
            onChangeText={setLabel}
            placeholder="Or write your own"
            placeholderTextColor={colors.light}
            maxLength={40}
          />
          <Text style={[sheet.label, { marginTop: 16 }]}>Amount</Text>
          <View style={[styles.lineItemInput, sheet.amountInput]}>
            <Text style={[styles.lineItemCurrency, { fontSize: 20 }]}>€</Text>
            <TextInput
              style={[styles.lineItemAmount, { fontSize: 22 }]}
              value={amount}
              onChangeText={v => setAmount(v.replace(/[^0-9.]/g, ''))}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={colors.light}
            />
          </View>
          {!!error && <Text style={sheet.error}>{error}</Text>}
          <TouchableOpacity style={sheet.submitBtn} activeOpacity={0.8} onPress={submit} accessibilityRole="button">
            <Text style={sheet.submitBtnText}>Add expense</Text>
          </TouchableOpacity>
        </DragSheet>
      </KeyboardAvoidingView>
    </Modal>
  )
}

// ─── Add Goal — name, target amount, optional deadline, icon selection ────
export function AddGoalSheet({ visible, onClose, onCreate }) {
  const { colors } = useTheme()
  const sheet = budgetSheetStyles(colors)
  const styles = budgetStyles(colors)
  const [name,     setName]     = useState('')
  const [target,   setTarget]   = useState('')
  const [deadline, setDeadline] = useState('')
  const [icon,     setIcon]     = useState('Target')
  const [saving,   setSaving]   = useState(false)
  const [error,    setError]    = useState('')

  useEffect(() => {
    if (visible) { setName(''); setTarget(''); setDeadline(''); setIcon('Target'); setError('') }
  }, [visible])

  async function submit() {
    if (!name.trim())               { setError('Give your goal a name.'); return }
    const val = parseFloat(target)
    if (!val || val <= 0)           { setError('Enter a target amount greater than €0.'); return }
    if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) { setError('Deadline should be in YYYY-MM-DD format.'); return }
    setSaving(true)
    setError('')
    const { error: err } = await onCreate({ name: name.trim(), target_amount: val, deadline: deadline || null, icon })
    setSaving(false)
    if (err) { setError('Could not create this goal. Please try again.'); return }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={sheet.backdrop}>
        <DragSheet onClose={onClose} style={sheet.sheet}>
          <View style={sheet.headerRow}>
            <Text style={sheet.title}>New Goal</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }} accessibilityRole="button" accessibilityLabel="Close">
              <X size={18} color={colors.muted} />
            </TouchableOpacity>
          </View>
          <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={sheet.label}>Goal name</Text>
            <TextInput style={sheet.input} value={name} onChangeText={setName} placeholder="e.g. New Laptop" placeholderTextColor={colors.light} />

            <Text style={[sheet.label, { marginTop: 16 }]}>Target amount</Text>
            <View style={[styles.lineItemInput, sheet.amountInput]}>
              <Text style={styles.lineItemCurrency}>€</Text>
              <TextInput
                style={styles.lineItemAmount}
                value={target}
                onChangeText={v => setTarget(v.replace(/[^0-9.]/g, ''))}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={colors.light}
              />
            </View>

            <Text style={[sheet.label, { marginTop: 16 }]}>Deadline (optional)</Text>
            <TextInput style={sheet.input} value={deadline} onChangeText={setDeadline} placeholder="YYYY-MM-DD" placeholderTextColor={colors.light} />

            <Text style={[sheet.label, { marginTop: 16 }]}>Icon</Text>
            <View style={sheet.iconRow}>
              {GOAL_ICON_KEYS.map(key => {
                const IconC = GOAL_ICONS[key]
                const active = icon === key
                return (
                  <TouchableOpacity
                    key={key}
                    style={[sheet.iconChip, active && sheet.iconChipActive]}
                    onPress={() => setIcon(key)}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel={`${key} icon`}
                    accessibilityState={{ selected: active }}
                  >
                    <IconC size={18} color={active ? colors.accentFg : colors.textPrimary} />
                  </TouchableOpacity>
                )
              })}
            </View>

            {!!error && <Text style={sheet.error}>{error}</Text>}
            <TouchableOpacity accessibilityRole="button" style={[sheet.submitBtn, saving && { opacity: 0.7 }]} activeOpacity={0.8} onPress={submit} disabled={saving}>
              {saving ? <ActivityIndicator color={colors.accentFg} /> : <Text style={sheet.submitBtnText}>Create Goal</Text>}
            </TouchableOpacity>
          </ScrollView>
        </DragSheet>
      </KeyboardAvoidingView>
    </Modal>
  )
}

// ─── SUSI Term (expandable) ───────────────────────────────────────────────────
export function SUSITerm({ item }) {
  const { colors } = useTheme()
  const styles = budgetStyles(colors)
  const [open, setOpen] = useState(false)
  return (
    <TouchableOpacity accessibilityRole="button" activeOpacity={0.8} onPress={() => setOpen(v => !v)}>
      <Card style={styles.termCard}>
        <View style={styles.termHeader}>
          <Text style={styles.termName}>{item.term}</Text>
          {open
            ? <ChevronUp   size={15} color={colors.textPrimary} />
            : <ChevronDown size={15} color={colors.muted} />}
        </View>
        {open && <Text style={styles.termPlain}>{item.plain}</Text>}
      </Card>
    </TouchableOpacity>
  )
}

