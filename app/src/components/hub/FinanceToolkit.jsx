import { useMemo, useState } from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import { Receipt, TrendingUp } from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'
import { getPartnerTierAdminList } from '../../lib/studioMetrics'
import {
  HUB_ACCENTS, Panel, SectionTitle, Stats, Bars, Note, Dot, Field, Input, Chips, Button, fmtEuro, useStatus,
} from './hubKit'

// The Finance dashboard's Partner Commercial Toolkit on a phone: Client Register,
// Tier Scorecard and A/B Revenue Model. The scoring and pricing maths is the same
// as the website's, line for line.

const ACCENT = HUB_ACCENTS.finance
export const TIER_LABELS = { access: 'Access', plus: 'Plus', signature: 'Signature candidate' }

function safeNumber(v, def = 0) { const n = Number(v); return Number.isFinite(n) ? n : def }
function pctWhole(x) { return x == null ? '-' : `${Number(x).toFixed(1)}%` }

const SCORE_ANCHORS = {
  size: {
    1: ['Early/local', 'Solo or very small operator with a narrow local footprint and early client base.'],
    2: ['Established local', 'Stable local operator with a meaningful customer base but limited reach beyond one area.'],
    3: ['Broader reach', 'Established city/regional reach, meaningful online reach, or clear ability to serve beyond one small locality.'],
    4: ['Scaled regional', 'Multi-location, strong regional presence, or a substantial digital operation serving a wide customer base.'],
    5: ['National-scale', 'Large, highly established operation with broad geographic reach or materially scaled distribution.'],
  },
  service: {
    1: ['Single service', 'One clear core offering with little meaningful service diversification.'],
    2: ['Core + add-ons', 'One primary service supported by a small number of related add-ons or packages.'],
    3: ['Multi-service', 'Several distinct customer-facing services or materially different delivery formats.'],
    4: ['Broad proposition', 'Multiple services plus bundles, recurring offers, online/offline formats or cross-selling opportunities.'],
    5: ['Service ecosystem', 'A broad suite of complementary services capable of serving multiple customer needs under one partner.'],
  },
  pricing: {
    1: ['Accessible', 'Clearly positioned toward the affordable end of comparable providers in its category.'],
    2: ['Lower-mid', 'Still value-oriented, but above the most accessible competitors in the same category.'],
    3: ['Mid-market', 'Broadly in line with established comparable providers in the category.'],
    4: ['Premium', 'Consistently priced above typical category peers, supported by a stronger or differentiated proposition.'],
    5: ['Top-end', 'At or near the premium end of the relevant category, with pricing itself forming part of the market positioning.'],
  },
}
const GROUP_LABEL = { size: 'Size', service: 'Service breadth', pricing: 'Pricing position' }

function classifyScores(s) {
  const vals = [s.size, s.service, s.pricing].map(v => Math.max(1, Math.min(5, safeNumber(v, 1))))
  const total = vals.reduce((a, b) => a + b, 0)
  const count3 = vals.filter(v => v >= 3).length
  const count4 = vals.filter(v => v >= 4).length
  let tier = 'access'
  if (total >= 12 && count4 >= 2) tier = 'signature'
  else if (total >= 8 && count3 >= 2) tier = 'plus'
  const spread = Math.max(...vals) - Math.min(...vals)
  const boundary = [7, 8, 11, 12].includes(total)
  return { total, tier, manual: boundary || spread >= 3 }
}
function tierConfig(tier) { return tier === 'plus' ? { name: 'Plus', fixed: 45, comm: 0.08 } : { name: 'Access', fixed: 15, comm: 0.10 } }
function calcPricing(tier, revenue, bRatePct, months) {
  const c = tierConfig(tier)
  const r = Math.max(0, safeNumber(revenue))
  const b = Math.max(0, Math.min(100, safeNumber(bRatePct))) / 100
  const m = Math.max(1, Math.min(36, safeNumber(months, 1)))
  const aMonthly = c.fixed + c.comm * r
  const bMonthly = b * r
  const eq = r > 0 ? c.comm + c.fixed / r : null
  return { c, r, b, m, aMonthly, bMonthly, a: aMonthly * m, bb: bMonthly * m, diff: (bMonthly - aMonthly) * m, eq }
}

function Line({ children, strong, small }) {
  const { colors } = useTheme()
  return <Text style={{ fontFamily: strong ? 'DMSans_600SemiBold' : 'DMSans_400Regular', fontSize: strong ? 14 : small ? 11.5 : 12.5, color: strong ? colors.textPrimary : colors.textSecondary, lineHeight: 18 }}>{children}</Text>
}

export default function FinanceToolkit({ clients, setClients, isLead, onError }) {
  const { colors } = useTheme()
  const st = useStatus()
  const [key, setKey] = useState('')
  const client = clients.find(c => `${c.entity_type}:${c.entity_id}` === key) || null
  const [score, setScore] = useState({ size: 1, service: 1, pricing: 1 })
  const [savingTier, setSavingTier] = useState(false)
  const result = useMemo(() => classifyScores(score), [score])
  const [modelTier, setModelTier] = useState('access')
  const [rev, setRev] = useState('500')
  const [bRate, setBRate] = useState('13')
  const [months, setMonths] = useState('1')
  const [why, setWhy] = useState('')
  const [savingPricing, setSavingPricing] = useState(false)
  const pricing = useMemo(() => calcPricing(modelTier, rev, bRate, months), [modelTier, rev, bRate, months])

  async function saveTier() {
    if (!client) return
    setSavingTier(true)
    try {
      const { error } = await supabase.rpc('set_partner_tier', { _entity_type: client.entity_type, _entity_id: client.entity_id, _tier: result.tier })
      if (error) throw error
      setClients((await getPartnerTierAdminList()).value || [])
    } catch (e) { onError(e.message || 'Could not save the tier assignment.') } finally { setSavingTier(false) }
  }
  async function savePricing() {
    if (!client) return
    setSavingPricing(true)
    try {
      if (pricing.b > 0 && bRate !== '') {
        if (!why.trim()) throw new Error('A rationale is required to record a negotiated Option B rate.')
        const { error } = await supabase.rpc('record_negotiated_rate', { _entity_type: client.entity_type, _entity_id: client.entity_id, _negotiated_commission_pct: safeNumber(bRate), _rationale: why.trim() })
        if (error) throw error
      } else {
        const { error } = await supabase.rpc('set_payment_option', { _entity_type: client.entity_type, _entity_id: client.entity_id, _payment_option: 'fixed' })
        if (error) throw error
      }
      setClients((await getPartnerTierAdminList()).value || [])
    } catch (e) { onError(e.message || 'Could not save the pricing decision.') } finally { setSavingPricing(false) }
  }

  const picker = (
    <Field label="Client">
      <Chips accent={ACCENT} value={key} onChange={v => { setKey(v); setScore({ size: 1, service: 1, pricing: 1 }) }}
        options={clients.map(c => ({ key: `${c.entity_type}:${c.entity_id}`, label: `${c.display_name} (${c.entity_type})` }))} />
    </Field>
  )

  return (
    <>
      <Panel>
        <SectionTitle eyebrow="Partner Commercial Toolkit" title="Client Register" caption="Real partners and coaches. Load one into the Tier Scorecard or A/B Revenue Model below to assess or reprice them." />
        {clients.length === 0 ? <Note>No partners or coaches found.</Note> : (
          <View style={{ gap: 8 }}>
            {clients.map(c => (
              <View key={`${c.entity_type}:${c.entity_id}`} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt, gap: 4 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={{ flex: 1, fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: colors.textPrimary }}>{c.display_name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.is_active ? st.green : st.red }} />
                    <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: colors.textPrimary }}>{c.is_active ? 'Active' : 'Inactive'}</Text>
                  </View>
                </View>
                <Line small>{`${String(c.entity_type)[0].toUpperCase()}${String(c.entity_type).slice(1)} \u00B7 ${c.category || 'No category'}`}</Line>
                <Line>{`Tier: ${c.tier ? TIER_LABELS[c.tier] || c.tier : 'Unassigned'} \u00B7 Payment option: ${c.payment_option || '-'}`}</Line>
                {isLead && <Line>{`Negotiated rate: ${c.negotiated_commission_pct != null ? pctWhole(c.negotiated_commission_pct) : '-'}`}</Line>}
                {!!c.founding_badge && <Line>Founding badge</Line>}
              </View>
            ))}
          </View>
        )}
        {!isLead && <View style={{ marginTop: 10 }}><Note>Negotiated rates are visible to finance leads, the founder and the co-director only. Ask your lead if you need a rate for a client.</Note></View>}
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Partner Commercial Toolkit" title="Tier Scorecard" caption="Size, service breadth and pricing position, scored 1 to 5 each. Access is 3 to 7, Plus is 8 to 11 with 2 or more at 3+, Signature candidate is 12 to 15 with 2 or more at 4+. Saving writes the tier to the client." />
        {picker}
        <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <Text style={{ fontFamily: 'DMSerifDisplay_400Regular', fontSize: 28, color: colors.textPrimary }}>{TIER_LABELS[result.tier]}</Text>
          <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: colors.textSecondary }}>{`${result.total} / 15`}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 }}>
          <Dot status={result.manual ? 'yellow' : 'green'} />
          <Line>{result.manual ? 'Finance review recommended' : 'Clear classification'}</Line>
        </View>
        <View style={{ gap: 10 }}>
          {['size', 'service', 'pricing'].map(g => (
            <View key={g} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surfaceAlt }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 13, color: colors.textPrimary }}>{GROUP_LABEL[g]}</Text>
                <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 12, color: colors.textSecondary }}>{`${score[g]} / 5`}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 6, marginBottom: 10 }}>
                {[1, 2, 3, 4, 5].map(n => {
                  const on = score[g] === n
                  return (
                    <TouchableOpacity key={n} onPress={() => setScore(s => ({ ...s, [g]: n }))} activeOpacity={0.8} accessibilityRole="button" accessibilityState={{ selected: on }}
                      style={{ flex: 1, height: 38, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: on ? ACCENT : colors.border, backgroundColor: on ? ACCENT : colors.surface }}>
                      <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 13, color: on ? '#FFFFFF' : colors.textPrimary }}>{n}</Text>
                    </TouchableOpacity>
                  )
                })}
              </View>
              <Line><Text style={{ fontFamily: 'DMSans_700Bold' }}>{`${score[g]}: ${SCORE_ANCHORS[g][score[g]][0]}. `}</Text>{SCORE_ANCHORS[g][score[g]][1]}</Line>
            </View>
          ))}
        </View>
        <View style={{ marginTop: 14 }}>
          <Button accent={ACCENT} disabled={!client} busy={savingTier} onPress={saveTier} label={`Save ${TIER_LABELS[result.tier]} to ${client ? client.display_name : 'client'}`} />
        </View>
      </Panel>

      <Panel>
        <SectionTitle eyebrow="Partner Commercial Toolkit" title="A/B Revenue Model" caption="Option A is a fixed fee plus a commission on revenue. Option B is a commission only. Equivalent B rate is the A commission plus the fixed fee divided by revenue. Saving an Option B rate records it against the client." />
        {picker}
        <Field label="Commercial tier">
          <Chips accent={ACCENT} value={modelTier} onChange={setModelTier} options={[{ key: 'access', label: 'Access: \u20AC15 + 10%' }, { key: 'plus', label: 'Plus: \u20AC45 + 8%' }]} />
        </Field>
        <Field label="Monthly partner revenue (EUR)"><Input value={rev} onChangeText={setRev} keyboardType="decimal-pad" /></Field>
        <Field label="Proposed Option B commission (%)"><Input value={bRate} onChangeText={setBRate} keyboardType="decimal-pad" /></Field>
        <Field label="Comparison period (months)"><Input value={months} onChangeText={setMonths} keyboardType="number-pad" /></Field>
        <Field label="Rationale (required to save a negotiated Option B rate)"><Input value={why} onChangeText={setWhy} multiline placeholder="Commercial context for this rate" /></Field>
        <Button accent={ACCENT} disabled={!client} busy={savingPricing} onPress={savePricing} label={`Save pricing to ${client ? client.display_name : 'client'}`} />

        <View style={{ backgroundColor: '#1E3A5F', borderRadius: 12, padding: 14, marginTop: 16, gap: 8 }}>
          <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 10.5, color: '#CBD8E7', textTransform: 'uppercase', letterSpacing: 0.6 }}>Model logic</Text>
          {['Option A = Fixed fee + (A commission \u00D7 Revenue)', 'Option B = B commission \u00D7 Revenue', 'Equivalent B rate = A commission + Fixed fee / Revenue'].map(t => (
            <Text key={t} style={{ fontFamily: 'DMSans_500Medium', fontSize: 12, color: '#F5F0E8', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 8, padding: 10 }}>{t}</Text>
          ))}
        </View>

        <View style={{ marginTop: 16 }}>
          <Stats columns={3} cells={[
            { key: 'a', label: 'Option A revenue', value: fmtEuro(Math.round(pricing.a * 100)), icon: Receipt },
            { key: 'b', label: 'Option B revenue', value: fmtEuro(Math.round(pricing.bb * 100)), icon: Receipt, accent: ACCENT },
            { key: 'e', label: 'Equivalent B rate', value: pricing.eq != null ? pctWhole(pricing.eq * 100) : '-', icon: TrendingUp, accent: st.green },
          ]} />
        </View>
        <View style={{ marginTop: 14 }}>
          <Bars accent={ACCENT} format={v => `\u20AC${Number(v).toFixed(2)}`} data={[{ name: 'Option A', value: pricing.a, color: '#2F6B9D' }, { name: 'Option B', value: pricing.bb, color: ACCENT }]} />
        </View>

        <View style={{ marginTop: 18 }}>
          <SectionTitle title="Revenue sensitivity" caption="Equivalent Option B commission required to match Option A at different monthly revenue levels." />
          {[100, 250, 500, 1000, 2000].map(r => {
            const z = calcPricing(modelTier, r, bRate, 1)
            return (
              <View key={r} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                <Text style={{ fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: colors.textPrimary }}>{`\u20AC${r.toLocaleString('en-IE')}`}</Text>
                <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12.5, color: colors.textSecondary }}>{`A: ${fmtEuro(Math.round(z.aMonthly * 100))} \u00B7 B rate: ${z.eq != null ? pctWhole(z.eq * 100) : 'N/A'}`}</Text>
              </View>
            )
          })}
        </View>
      </Panel>
    </>
  )
}
