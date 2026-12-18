import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity } from 'react-native'
import { Info } from 'lucide-react-native'
import Card from '../ui/Card'
import { useTheme } from '../../context/ThemeContext'
import { SUSI_BANDS, SUSI_FEE_THRESHOLD, SUSI_FEE_PER_DEP } from './budgetData'
import { budgetStyles } from './budgetStyles'

// ─── SUSI Estimator ───────────────────────────────────────────────────────────
export default function SUSIEstimator() {
  const { colors } = useTheme()
  const styles = budgetStyles(colors)
  const [income,     setIncome]     = useState('')
  const [dependants, setDependants] = useState('1')
  const [adjacent,   setAdjacent]   = useState(false)
  const [result,     setResult]     = useState(null)

  function estimate() {
    const inc  = parseFloat(income) || 0
    const deps = Math.max(1, parseInt(dependants) || 1)

    // Walk through each band — threshold scales up per additional dependant
    let matched = null
    for (let i = 0; i < SUSI_BANDS.length; i++) {
      const b = SUSI_BANDS[i]
      const threshold = b.threshold + (deps - 1) * b.perDep
      if (inc <= threshold) { matched = b; break }
    }

    if (matched) {
      const maintenance = adjacent ? matched.adj : matched.nonadj
      setResult({
        band: matched.band,
        maintenance,
        feeOnly: false,
        note: `Based on your household income, you may qualify for the ${matched.band} maintenance grant.`,
      })
    } else if (inc <= SUSI_FEE_THRESHOLD + (deps - 1) * SUSI_FEE_PER_DEP) {
      setResult({
        band: 'Fee Only',
        maintenance: 0,
        feeOnly: true,
        note: 'Your income may be above the maintenance grant threshold but you could still qualify for a fee contribution grant toward your Student Contribution Charge. Check susi.ie for the exact fee bands.',
      })
    } else {
      setResult({
        band: 'over',
        maintenance: 0,
        feeOnly: false,
        note: 'Based on your income, your household may be above all SUSI thresholds for this year. Thresholds change annually, so it is always worth checking susi.ie directly.',
      })
    }
  }

  const depOpts = ['1', '2', '3', '4', '5', '6+']

  return (
    <View>
      <View style={styles.estimatorDisclaimer}>
        <Info size={13} color={colors.warning} />
        <Text style={styles.estimatorDisclaimerText}>
          Estimator only, not an official assessment. Rates are published 2026/27 figures from susi.ie. Your actual award depends on full means testing.
        </Text>
      </View>

      <Card style={styles.estimatorCard}>
        <Text style={styles.estimatorFieldLabel}>Household reckonable income (€)</Text>
        <View style={[styles.lineItemInput, styles.estimatorInput]}>
          <Text style={styles.lineItemCurrency}>€</Text>
          <TextInput
            style={[styles.lineItemAmount, { fontSize: 17 }]}
            value={income}
            onChangeText={val => { setIncome(val.replace(/[^0-9.]/g, '')); setResult(null) }}
            keyboardType="decimal-pad"
            placeholder="e.g. 38000"
            placeholderTextColor={colors.light}
          />
        </View>

        <Text style={[styles.estimatorFieldLabel, { marginTop: 16 }]}>Number of dependants in household</Text>
        <View style={styles.depRow}>
          {depOpts.map(opt => (
            <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: dependants === opt }}
              key={opt}
              style={[styles.depChip, dependants === opt && styles.depChipActive]}
              onPress={() => { setDependants(opt); setResult(null) }}
              activeOpacity={0.8}
            >
              <Text style={[styles.depChipText, dependants === opt && styles.depChipTextActive]}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.estimatorFieldLabel, { marginTop: 16 }]}>Distance from college</Text>
        <View style={styles.depRow}>
          <TouchableOpacity accessibilityRole="button"
            style={[styles.depChip, { flex: 1 }, !adjacent && styles.depChipActive]}
            onPress={() => { setAdjacent(false); setResult(null) }}
            activeOpacity={0.8}
          >
            <Text style={[styles.depChipText, !adjacent && styles.depChipTextActive]}>Non-Adjacent (30km+)</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: !!adjacent }}
            style={[styles.depChip, { flex: 1 }, adjacent && styles.depChipActive]}
            onPress={() => { setAdjacent(true); setResult(null) }}
            activeOpacity={0.8}
          >
            <Text style={[styles.depChipText, adjacent && styles.depChipTextActive]}>Adjacent (under 30km)</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity accessibilityRole="button" style={styles.estimateBtn} onPress={estimate} activeOpacity={0.8}>
          <Text style={styles.estimateBtnText}>Estimate My Eligibility</Text>
        </TouchableOpacity>
      </Card>

      {result && (
        <Card style={[styles.resultCard, (result.band === 'over' || result.feeOnly) && styles.resultCardOver]}>
          {result.maintenance > 0 && (
            <View style={styles.resultAmount}>
              <Text style={styles.resultAmtLabel}>Estimated annual maintenance grant</Text>
              <Text style={styles.resultAmtValue}>€{result.maintenance.toLocaleString()}</Text>
              <Text style={styles.resultAmtSub}>
                {adjacent ? 'Adjacent rate' : 'Non-adjacent rate'} · {result.band}
              </Text>
            </View>
          )}
          <Text style={styles.resultNote}>{result.note}</Text>
          <Text style={styles.resultDisclaimer}>
            This estimate does not account for all SUSI eligibility conditions. The fee contribution grant may also apply. Official assessment only at susi.ie.
          </Text>
        </Card>
      )}
    </View>
  )
}
