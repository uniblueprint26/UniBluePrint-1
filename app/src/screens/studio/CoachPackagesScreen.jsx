import { useCallback, useState } from 'react'
import { View, Text, Switch, StyleSheet, Alert } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { ToolScreen, Card, Eyebrow, Body, Btn, Chip, Field, FormSheet } from '../../components/explore/ToolBits'
import { Busy, SwitchingOn, Empty, Pill, useMyCoach, euros } from '../../components/toolkit/ToolkitBits'
import { listPackages, savePackage, setPackageActive, deletePackage, friendly } from '../../lib/coachToolkit'
import { STARTER_PACKAGES, PACKAGE_PERK_IDEAS } from '../../constants/coachStarters'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

const BLANK = { title: '', blurb: '', sessions: '1', session_minutes: '30', price_eur: '', valid_days: '', includes: '', perks: '' }

export default function CoachPackagesScreen({ navigation }) {
  const { colors } = useTheme()
  const { userId, loading: coachLoading } = useMyCoach()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!userId) return
    const r = await listPackages(userId, { all: true })
    setRows(r.data || []); setMissing(r.missing); setLoading(false)
  }, [userId])
  useFocusEffect(useCallback(() => { load() }, [load]))

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const edit = p => setForm(p ? {
    id: p.id, title: p.title, blurb: p.blurb || '', sessions: String(p.sessions), session_minutes: String(p.session_minutes),
    price_eur: p.price_cents ? String(p.price_cents / 100) : '', valid_days: p.valid_days ? String(p.valid_days) : '',
    includes: (p.includes || []).join('\n'), perks: (p.perks || []).join('\n'), active: p.active,
  } : { ...BLANK })
  const fromStarter = s => setForm({
    ...BLANK, title: s.title, blurb: s.blurb, sessions: String(s.sessions), session_minutes: String(s.session_minutes),
    price_eur: s.price_eur ? String(s.price_eur) : '', valid_days: s.valid_days ? String(s.valid_days) : '', includes: s.includes.join('\n'),
  })

  async function save() {
    if (!form.title.trim()) return Alert.alert('Add a name', 'Give the package a name.')
    setBusy(true)
    const r = await savePackage(userId, {
      ...form,
      includes: form.includes.split('\n').map(x => x.trim()).filter(Boolean),
      perks: form.perks.split('\n').map(x => x.trim()).filter(Boolean),
    })
    setBusy(false)
    if (r.error) return Alert.alert('Not saved', friendly(r.error))
    setForm(null); load()
  }
  function confirmDelete(p) {
    Alert.alert('Delete this package?', 'Members will no longer see it. Past bookings are kept.', [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deletePackage(p.id); load() } },
    ])
  }
  const addPerk = t => set('perks', form.perks.includes(t) ? form.perks : (form.perks ? `${form.perks}\n${t}` : t))

  return (
    <ToolScreen navigation={navigation} title="Packages" subtitle="What members can book with you">
      {coachLoading || loading ? <Busy /> : missing ? <SwitchingOn what="Packages" /> : (
        <>
          <Btn label="Add a package" onPress={() => edit(null)} />
          {rows.length === 0 && (
            <>
              <Empty title="No packages yet" body="Start from one of ours and change anything. You set your own prices." />
              <Eyebrow style={{ marginTop: 22 }}>From UBP</Eyebrow>
              {STARTER_PACKAGES.map(s => (
                <Card key={s.key} style={{ marginTop: 10 }}>
                  <Text style={[st.title, { color: colors.textPrimary }]}>{s.title}</Text>
                  <Body secondary style={{ marginTop: 4 }}>{s.blurb}</Body>
                  <Body secondary style={{ marginTop: 6 }}>{s.sessions} x {s.session_minutes} min</Body>
                  <Btn kind="secondary" label="Use this" onPress={() => fromStarter(s)} style={{ marginTop: 12 }} />
                </Card>
              ))}
            </>
          )}
          {rows.map(p => (
            <Card key={p.id} style={{ marginTop: 12 }}>
              <View style={st.head}>
                <Text style={[st.title, { color: colors.textPrimary, flex: 1 }]}>{p.title}</Text>
                <Text style={[st.price, { color: colors.goldText || colors.textPrimary }]}>{euros(p.price_cents)}</Text>
              </View>
              <Body secondary style={{ marginTop: 4 }}>{p.sessions} x {p.session_minutes} min{p.valid_days ? `, use within ${p.valid_days} days` : ''}</Body>
              {!!p.blurb && <Body style={{ marginTop: 8 }}>{p.blurb}</Body>}
              {(p.includes || []).map((t, i) => <Body key={i} secondary style={{ marginTop: 4 }}>• {t}</Body>)}
              {(p.perks || []).length > 0 && <View style={st.pills}>{p.perks.map((t, i) => <Pill key={i} label={t} tone="good" />)}</View>}
              <View style={st.foot}>
                <View style={st.switchRow}>
                  <Switch value={p.active} onValueChange={async v => { await setPackageActive(p.id, v); load() }} />
                  <Text style={[st.small, { color: colors.textSecondary }]}>{p.active ? 'Showing to members' : 'Hidden'}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Btn kind="secondary" label="Edit" onPress={() => edit(p)} />
                  <Btn kind="ghost" label="Delete" onPress={() => confirmDelete(p)} />
                </View>
              </View>
            </Card>
          ))}
        </>
      )}

      <FormSheet visible={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit package' : 'New package'}>
        {form && (
          <View style={{ gap: 4, paddingTop: 6 }}>
            <Field label="Name" value={form.title} onChangeText={v => set('title', v)} placeholder="Starter 3" maxLength={80} />
            <Field label="What it is" value={form.blurb} onChangeText={v => set('blurb', v)} placeholder="Three sessions to get you moving" multiline maxLength={400} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Field style={{ flex: 1 }} label="Sessions" value={form.sessions} onChangeText={v => set('sessions', v.replace(/\D/g, ''))} keyboardType="number-pad" />
              <Field style={{ flex: 1 }} label="Minutes each" value={form.session_minutes} onChangeText={v => set('session_minutes', v.replace(/\D/g, ''))} keyboardType="number-pad" />
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Field style={{ flex: 1 }} label="Price in euro" value={form.price_eur} onChangeText={v => set('price_eur', v.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" placeholder="0 is free" />
              <Field style={{ flex: 1 }} label="Use within (days)" value={form.valid_days} onChangeText={v => set('valid_days', v.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="Optional" />
            </View>
            <Field label="What is included" hint="One per line" value={form.includes} onChangeText={v => set('includes', v)} multiline />
            <Field label="Extra perks" hint="One per line. Tap an idea to add it." value={form.perks} onChangeText={v => set('perks', v)} multiline />
            <View style={st.chips}>{PACKAGE_PERK_IDEAS.map(t => <Chip key={t} label={t} onPress={() => addPerk(t)} />)}</View>
            <Btn label={busy ? 'Saving' : 'Save package'} onPress={save} disabled={busy} style={{ marginTop: 16 }} />
          </View>
        )}
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  title: { fontFamily: fonts.serif, fontSize: 19 },
  price: { fontFamily: fonts.sansSemiBold, fontSize: 16 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  foot: { marginTop: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  small: { fontFamily: fonts.sans, fontSize: 12.5 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
})
