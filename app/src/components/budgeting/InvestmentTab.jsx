import { View, Text } from 'react-native'
import { PiggyBank, ShieldAlert, Scale, Clock as ClockIcon, Lock } from 'lucide-react-native'
import Card from '../ui/Card'
import SectionHeader from '../ui/SectionHeader'
import EmptyState from '../ui/EmptyState'
import { spacing } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { useInvestmentAccess } from '../../hooks/useInvestmentAccess'
import InvestmentPartnerPlaceholder from './InvestmentPartnerPlaceholder'
import { INVEST_TERMS } from './budgetData'
import { SUSITerm } from './budgetParts'
import { budgetStyles } from './budgetStyles'

// ─── Investment Tab ───────────────────────────────────────────────────────────
// Structure: fundamentals first (what investing is, risk basics, why time
// matters, a plain-language glossary), then the investment partner
// placeholder (see InvestmentPartnerPlaceholder), then a risk disclosure.
// No trading promotion of any kind lives here.
export default function InvestmentTab({ navigation }) {
  const { canAccess, hasDateOfBirth, minAge, loading } = useInvestmentAccess()

  // Fail closed: while the profile is still loading, or for anyone under
  // minAge (18) — including every account with no date_of_birth on file at
  // all, which is every user created before this field existed. Nobody
  // sees the investment content below on an assumed age.
  if (loading) return null
  if (!canAccess) {
    return (
      <EmptyState
        icon={Lock}
        title="Investing content is for adults."
        subtitle={
          hasDateOfBirth
            ? `This tab covers investing education, so we only show it to people aged ${minAge} and over. It'll unlock automatically once you turn ${minAge}.`
            : `This tab covers investing education, so we only show it to people aged ${minAge} and over. We don't have a date of birth on file for your account yet, so it stays hidden until we do.`
        }
      />
    )
  }

  return <InvestmentTabContent navigation={navigation} />
}

// The actual Investment tab content, split out from the age gate above so
// the gate itself stays simple to read and nothing below it ever renders
// for someone who hasn't cleared it.
function InvestmentTabContent({ navigation }) {
  const { colors } = useTheme()
  const styles = budgetStyles(colors)
  return (
    <View>
      <Card style={styles.investIntro}>
        <Text style={styles.investIntroTitle}>Investing basics</Text>
        <Text style={styles.investIntroBody}>
          UniBlueprint doesn't give financial advice. Everything below is general education, not a recommendation to buy, sell, or trade anything. Do your own research, and only ever commit money you can afford to lose.
        </Text>
      </Card>

      {/* Fundamentals */}
      <SectionHeader eyebrow="Investing Basics" title="What Investing Actually Is" style={{ marginTop: spacing.xl }} />
      <View style={{ gap: 12 }}>
        <Card style={styles.investFactCard}>
          <View style={styles.investFactHeader}>
            <PiggyBank size={16} color={colors.textPrimary} />
            <Text style={styles.investFactTitle}>Saving vs. Investing</Text>
          </View>
          <Text style={styles.investFactBody}>
            Saving means keeping money somewhere safe and easy to reach, a bank account, credit union, or An Post, for short-term goals and an emergency fund. It won't fall in value overnight, but it also won't grow much faster than inflation. Investing means putting money into assets, shares, funds, property, that can grow over time, but can also fall in value. You're accepting some risk of loss in exchange for the chance of growing your money faster than a savings account can. Most guidance says build a small emergency fund first, money you're not investing because you might need it at short notice, before putting anything into the markets.
          </Text>
        </Card>

        <Card style={styles.investFactCard}>
          <View style={styles.investFactHeader}>
            <Scale size={16} color={colors.textPrimary} />
            <Text style={styles.investFactTitle}>Risk and Reward</Text>
          </View>
          <Text style={styles.investFactBody}>
            There's no such thing as an investment that's both completely safe and fast-growing. As a rule, the higher the potential return, the higher the potential loss. Diversification, spreading money across many different investments instead of one company or one trade, is one of the main ways investors manage that risk. It doesn't remove risk, but it limits how much damage any single investment going badly can do. How much risk makes sense for you depends on your own situation: how soon you might need the money, and how much of a loss you could genuinely handle without panic-selling at the worst possible time.
          </Text>
        </Card>
      </View>

      <SectionHeader eyebrow="The Power of Time" title="Why Starting Early Matters" style={{ marginTop: spacing.xl }} />
      <Card style={styles.investFactCard}>
        <View style={styles.investFactHeader}>
          <ClockIcon size={16} color={colors.textPrimary} />
          <Text style={styles.investFactTitle}>Compounding, and time in the market</Text>
        </View>
        <Text style={styles.investFactBody}>
          Compounding is what happens when the returns your money earns start earning returns of their own, it snowballs. That's why starting early tends to matter more than starting big.
        </Text>
        <View style={styles.investIllustration}>
          <Text style={styles.investIllustrationLabel}>FOR ILLUSTRATION ONLY, NOT A FORECAST</Text>
          <Text style={styles.investIllustrationBody}>
            €50/month invested from age 20 to 60, at a hypothetical 6% average annual return, could grow to roughly €99,000 from €24,000 actually put in. The same €50/month starting ten years later, at 30, over 30 years, could grow to roughly €50,000, about half the result, from only €6,000 less contributed.
          </Text>
        </View>
        <Text style={styles.investFactBody}>
          Real returns aren't smooth or guaranteed, some years are negative. That's exactly why "time in the market", staying invested through the ups and downs, tends to matter more for long-term growth than trying to time exactly when to buy and sell.
        </Text>
      </Card>

      {/* Glossary */}
      <SectionHeader eyebrow="Plain Language" title="Common Investing Terms" style={{ marginTop: spacing.xl }} />
      <View style={{ gap: 10 }}>
        {INVEST_TERMS.map(t => <SUSITerm key={t.term} item={t} />)}
      </View>

      {/* Investment guidance points only to the finance coach in Elevation: opens
          her coach profile (Zainab Adeyemi, Soft Life Investing). */}
      <InvestmentPartnerPlaceholder />

      {/* Strengthened risk disclosure */}
      <Card style={styles.investRiskCard}>
        <View style={styles.investRiskHeader}>
          <ShieldAlert size={17} color={colors.destructive} />
          <Text style={styles.investRiskTitle}>Before You Commit Any Money</Text>
        </View>
        <Text style={styles.investRiskBody}>
          All investing carries real risk, including the risk of losing some or all of the money involved. Past performance and any stated targets are not guarantees of future results. Only ever invest money you can genuinely afford to lose, and consider independent financial advice for anything beyond general education.
        </Text>
      </Card>
    </View>
  )
}

