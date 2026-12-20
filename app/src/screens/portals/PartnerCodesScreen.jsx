import { useCallback, useState } from 'react'
import { View, Text, StyleSheet, Switch, Alert, Share } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { ToolScreen, Card, Eyebrow, Body, Btn, Chip, Field, FormSheet } from '../../components/explore/ToolBits'
import { Busy, SwitchingOn, Empty, PerksList, useMyPartner } from '../../components/toolkit/ToolkitBits'
import { createOfferCode, getOfferStats, setOfferActive, friendly } from '../../lib/coachToolkit'
import { PARTNER_PERKS } from '../../constants/perks'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

const KINDS = [['percent', 'Percent off'], ['amount', 'Euro off'], ['freebie', 'Something free']]
const BLANK = { label: '', kind: 'percent', value: '10', endsOn: '', maxUses: '', proOnly: true }

// A partner makes offer codes, sees how many members opened and used each,
// and can switch one off at any time.
export default function PartnerCodesScreen({ navigation }) {
  const { colors } = useTheme()
  const { partner, loading: pLoading } = useMyPartner()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!partner?.id) { setLoading(false); return }
    const r = await getOfferStats(partner.id)
    setRows(r.data || []); setMissing(r.missing); setLoading(false)
  }, [partner?.id])
  useFocusEffect(useCallback(() => { load() }, [load]))

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  async function make() {
    if (form.label.trim().length < 2) return Alert.alert('Name the offer', 'Say what members get, like "10% off any coffee".')
    if (form.kind !== 'freebie' && !Number(form.value)) return Alert.alert('Add an amount', 'How much is the offer?')
    if (form.endsOn && !/^\d{4}-\d{2}-\d{2}$/.test(form.endsOn)) return Alert.alert('Check the date', 'Use the format 2027-03-31, or leave it blank.')
    setBusy(true)
    const r = await createOfferCode({
      partnerId: partner.id, label: form.label, kind: form.kind, value: form.kind === 'freebie' ? 0 : Number(form.value),
      endsOn: form.endsOn || null, maxUses: form.maxUses ? Number(form.maxUses) : null, proOnly: form.proOnly,
    })
    setBusy(false)
    if (r.error) return Alert.alert('Not made', friendly(r.error))
    setForm(null); load()
  }

  return (
    <ToolScreen navigation={navigation} title="Offer codes" subtitle={partner?.name || 'Offers for members'}>
      {pLoading || loading ? <Busy /> : !partner ? (
        <Empty title="No business linked yet" body="Ask the UniBlueprint team to link your account to your business." />
      ) : missing ? <SwitchingOn what="Offer codes" /> : (
        <>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn style={{ flex: 1 }} label="Make a code" onPress={() => setForm({ ...BLANK })} />
            <Btn style={{ flex: 1 }} kind="secondary" label="Scan a pass" onPress={() => navigation.navigate('PartnerScan')} />
          </View>
          {rows.length === 0 ? <Empty title="No codes yet" body="Make your first one. Members see it on your profile and show a pass to use it." /> : rows.map(r => (
            <Card key={r.code_id} style={{ marginTop: 12 }}>
              <Text style={[st.title, { color: colors.textPrimary }]}>{r.label}</Text>
              <Text style={[st.code, { color: colors.textSecondary }]}>{r.code}</Text>
              <View style={st.stats}>
                <View><Text style={[st.num, { color: colors.textPrimary }]}>{Number(r.claimed)}</Text><Text style={[st.small, { color: colors.textSecondary }]}>opened</Text></View>
                <View><Text style={[st.num, { color: colors.textPrimary }]}>{Number(r.redeemed)}</Text><Text style={[st.small, { color: colors.textSecondary }]}>used</Text></View>
              </View>
              <View style={st.foot}>
                <View style={st.sw}>
                  <Switch value={r.active} onValueChange={async v => { await setOfferActive(r.code_id, v); load() }} />
                  <Text style={[st.small, { color: colors.textSecondary }]}>{r.active ? 'Live' : 'Switched off'}</Text>
                </View>
                <Btn kind="ghost" label="Share" onPress={() => Share.share({ message: `${partner.name}: ${r.label}. Find it in UniBlueprint under Lifestyle.` }).catch(() => {})} />
              </View>
            </Card>
          ))}
        </>
      )}
      {!!partner && <PerksList perks={PARTNER_PERKS} title="Your partner perks" />}

      <FormSheet visible={!!form} onClose={() => setForm(null)} title="Make a code">
        {form && (
          <View style={{ paddingTop: 6 }}>
            <Field label="What do members get?" value={form.label} onChangeText={v => set('label', v)} placeholder="10% off any coffee" maxLength={80} />
            <Eyebrow>Type</Eyebrow>
            <View style={st.chips}>{KINDS.map(([k, l]) => <Chip key={k} label={l} active={form.kind === k} onPress={() => set('kind', k)} />)}</View>
            {form.kind !== 'freebie' && <Field style={{ marginTop: 12 }} label={form.kind === 'percent' ? 'Percent' : 'Euro'} value={form.value} onChangeText={v => set('value', v.replace(/\D/g, '').slice(0, 5))} keyboardType="number-pad" />}
            <Field style={{ marginTop: 6 }} label="Ends on" hint="Optional. Like 2027-03-31." value={form.endsOn} onChangeText={v => set('endsOn', v.replace(/[^0-9-]/g, '').slice(0, 10))} keyboardType="numbers-and-punctuation" />
            <Field label="Most uses in total" hint="Optional. Leave blank for no limit." value={form.maxUses} onChangeText={v => set('maxUses', v.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" />
            <View style={st.sw}>
              <Switch value={form.proOnly} onValueChange={v => set('proOnly', v)} />
              <Text style={[st.small, { color: colors.textSecondary, flex: 1 }]}>Only Pro members can use it</Text>
            </View>
            <Btn label={busy ? 'Making' : 'Make code'} onPress={make} disabled={busy} style={{ marginTop: 16 }} />
          </View>
        )}
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  title: { fontFamily: fonts.serif, fontSize: 19 },
  code: { fontFamily: fonts.sansSemiBold, fontSize: 13, letterSpacing: 1.5, marginTop: 4 },
  stats: { flexDirection: 'row', gap: 32, marginTop: 14 },
  num: { fontFamily: fonts.serif, fontSize: 26 },
  small: { fontFamily: fonts.sans, fontSize: 12.5 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  sw: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
})
