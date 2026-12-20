import { useState } from 'react'
import { View, Text, TouchableOpacity, Linking } from 'react-native'
import { ChevronRight, ExternalLink, CheckCircle, Circle } from 'lucide-react-native'
import Card from '../ui/Card'
import SectionHeader from '../ui/SectionHeader'
import { spacing, fonts } from '../../constants/theme'
import { useUserType } from '../../hooks/useUserType'
import { useTheme } from '../../context/ThemeContext'
import { SUSI_TERMS, OTHER_SCHEMES, APPLICATION_STEPS } from './budgetData'
import { SchemeCard, SUSITerm } from './budgetParts'
import { budgetStyles } from './budgetStyles'
import SUSIEstimator from './SUSIEstimator'

// ─── SUSI Tab ─────────────────────────────────────────────────────────────────
export default function SUSITab() {
  const { colors } = useTheme()
  const styles = budgetStyles(colors)
  const [checkedSteps, setCheckedSteps] = useState([])
  const { userType } = useUserType()
  const [who, setWho] = useState(null)
  const myGroup = userType === 'apprentice' ? 'apprentices' : userType === 'worker' ? 'workers' : 'students'
  const group = who || 'all'
  const shown = OTHER_SCHEMES.filter(s => group === 'all' || (s.tags || []).includes(group))
  const GROUPS = [['all', 'All'], ['students', 'Students'], ['apprentices', 'Apprentices'], ['workers', 'Workers']]

  function toggleStep(i) {
    setCheckedSteps(prev =>
      prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]
    )
  }

  return (
    <View>
      {/* Editorial intro */}
      <Card style={styles.susiIntro}>
        <Text style={styles.susiIntroTitle}>Every grant and scheme worth knowing</Text>
        <Text style={styles.susiIntroBody}>
          SUSI is the biggest one, and it's where most students should start, but it isn't the only real financial support available. Depending on your situation, several of these can apply alongside SUSI, not instead of it.
        </Text>
        <Text style={[styles.susiIntroBody, { marginTop: 12 }]}>
          A lot of students who qualify for something never apply, either because the process feels complicated or they assume they won't be eligible. This guide is here to change that. If there's a chance you're eligible, it's worth fifteen minutes to find out.
        </Text>
      </Card>

      {/* CourseCompass — more funding options beyond what's listed here */}
      <TouchableOpacity accessibilityRole="button" activeOpacity={0.8} onPress={() => Linking.openURL('https://coursecompass.ie')}>
        <View style={styles.compassLinkRow}>
          <Text style={styles.compassLinkText}>Find more funding options on CourseCompass</Text>
          <ChevronRight size={15} color={colors.textPrimary} />
        </View>
      </TouchableOpacity>

      {/* What can you get */}
      <SectionHeader eyebrow="Types of Support" title="What SUSI Can Cover" style={{ marginTop: spacing.xl }} />
      <View style={{ gap: 12 }}>
        <Card style={styles.susiGrantCard}>
          <Text style={styles.susiGrantType}>Maintenance Grant</Text>
          <Text style={styles.susiGrantDesc}>
            A direct contribution toward your living costs: rent, food, transport, and general expenses while you study. Paid as a lump sum or in instalments, depending on the rate you're awarded.
          </Text>
          <View style={styles.susiRates}>
            <View style={styles.susiRateRow}>
              <Text style={styles.susiRateLabel}>Special Rate · Non-adjacent</Text>
              <Text style={styles.susiRateValue}>€7,936/yr</Text>
            </View>
            <View style={styles.susiRateRow}>
              <Text style={styles.susiRateLabel}>Special Rate · Adjacent</Text>
              <Text style={styles.susiRateValue}>€3,230/yr</Text>
            </View>
            <View style={styles.susiRateRow}>
              <Text style={styles.susiRateLabel}>Band 1 (Full) · Non-adjacent</Text>
              <Text style={styles.susiRateValue}>€4,722/yr</Text>
            </View>
            <View style={[styles.susiRateRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.susiRateLabel}>Band 1 (Full) · Adjacent</Text>
              <Text style={styles.susiRateValue}>€1,774/yr</Text>
            </View>
          </View>
          <Text style={styles.susiRateNote}>
            2026/27 rates from susi.ie. Partial maintenance (Bands 2 to 4: €612 to €3,532/yr) available above Band 1 threshold. Use the estimator below to find your band.
          </Text>
        </Card>

        <Card style={styles.susiGrantCard}>
          <Text style={styles.susiGrantType}>Fee Contribution Grant</Text>
          <Text style={styles.susiGrantDesc}>
            SUSI can also cover part or all of your Student Contribution Charge (the €3,000 annual registration fee most undergraduates pay). Higher household income can still qualify for a partial fee contribution even if you're above the maintenance grant threshold.
          </Text>
        </Card>
      </View>

      {/* Key Terms */}
      <SectionHeader eyebrow="Plain Language" title="Key Terms Explained" style={{ marginTop: spacing.xl }} />
      <View style={{ gap: 10 }}>
        {SUSI_TERMS.map(t => <SUSITerm key={t.term} item={t} />)}
      </View>

      {/* SUSI Estimator */}
      <SectionHeader eyebrow="Live Estimator" title="Check Your Eligibility" style={{ marginTop: spacing.xl }} />
      <SUSIEstimator />

      {/* Application checklist */}
      <SectionHeader eyebrow="How to Apply" title="Application Checklist" style={{ marginTop: spacing.xl }} />
      <Card style={styles.checklistCard}>
        {APPLICATION_STEPS.map((step, i) => {
          const done = checkedSteps.includes(i)
          return (
            <TouchableOpacity accessibilityRole="button"
              key={i}
              style={[styles.checklistRow, i < APPLICATION_STEPS.length - 1 && styles.checklistRowBorder]}
              onPress={() => toggleStep(i)}
              activeOpacity={0.8}
            >
              {done
                ? <CheckCircle size={18} color={colors.success} />
                : <Circle      size={18} color={colors.light} />}
              <Text style={[styles.checklistText, done && styles.checklistTextDone]} numberOfLines={4}>
                {step}
              </Text>
            </TouchableOpacity>
          )
        })}
      </Card>

      {/* Official link CTA */}
      <TouchableOpacity accessibilityRole="button" style={styles.susiCta} activeOpacity={0.8} onPress={() => Linking.openURL('https://susi.ie')}>
        <View>
          <Text style={styles.susiCtaLabel}>Ready to apply?</Text>
          <Text style={styles.susiCtaTitle}>Go to susi.ie</Text>
        </View>
        <ExternalLink size={20} color={colors.accentFg} />
      </TouchableOpacity>

      {/* Other real Irish grants and schemes, alongside SUSI */}
      <SectionHeader eyebrow="Beyond SUSI" title="Other Grants & Schemes" style={{ marginTop: spacing.xl }} />
      <Text style={styles.schemesIntro}>
        These are separate applications, separate funding bodies, and worth checking even if you already get SUSI, or even if SUSI turned you down.
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        {GROUPS.map(([key, label]) => {
          const on = group === key
          return (
            <TouchableOpacity
              key={key}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              activeOpacity={0.8}
              onPress={() => setWho(key)}
              style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: on ? colors.accentBg : colors.surfaceAlt }}
            >
              <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: on ? colors.accentFg : colors.muted }}>
                {label}{key === myGroup && key !== 'all' ? ' · you' : ''}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>
      <Text style={styles.schemesIntro}>{shown.length} {shown.length === 1 ? 'scheme' : 'schemes'}. Tap one to see how to apply. Check the official page before you apply, as amounts and dates change.</Text>
      <View style={{ gap: 12 }}>
        {shown.map(s => <SchemeCard key={s.name} item={s} />)}
      </View>
    </View>
  )
}

