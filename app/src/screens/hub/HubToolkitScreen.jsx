import { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { Copy, Plus, Trash2 } from 'lucide-react-native'
import { ToolScreen, Card, Body, Btn, Field, FormSheet, Eyebrow } from '../../components/explore/ToolBits'
import { Section, SampleBanner, ChipRow, Pill, Empty, useHubData } from '../../components/hub/HubBits'
import { AreaChart, Meter, CHART } from '../../components/hub/Charts'
import { addPrinciple, logPrinciple, removePrinciple, addStarterPrinciples, setSetting } from '../../lib/hubStore'
import { syncHubReminders } from '../../lib/hubReminders'
import { principleTrend, principleOnTrack, weeksTracked } from '../../lib/hubStats'
import { TEMPLATES, AI_SHELF, PRINCIPLE_STARTERS, COMMS } from '../../constants/placementCurriculum'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

export default function HubToolkitScreen({ navigation }) {
  const { colors } = useTheme()
  const { s, sample } = useHubData()
  const [tab, setTab] = useState('templates')
  const [tpl, setTpl] = useState(null)
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState({ text: '', metric: '', target: '', unit: '', lowerIsBetter: false })
  const [logFor, setLogFor] = useState(null)
  const [val, setVal] = useState('')
  const set = s.settings

  async function copy(text) {
    try { await Clipboard.setStringAsync(text); Alert.alert('Copied', 'Paste it into a doc.') } catch { Alert.alert('Could not copy') }
  }
  async function remind(on) {
    const r = await syncHubReminders({ on, quiet: set.quiet, quietStart: set.quietStart, quietEnd: set.quietEnd }, { ask: on })
    if (on && r === 'denied') return Alert.alert('Notifications are off', 'Turn them on for UniBlueprint in your phone settings.')
    setSetting('remind', on && r === 'scheduled')
  }
  const row = (label, sub, key, onChange) => (
    <View style={[st.setRow, { borderTopColor: colors.border }]}>
      <View style={{ flex: 1 }}><Text style={[st.setT, { color: colors.textPrimary }]}>{label}</Text><Text style={[st.small, { color: colors.textSecondary }]}>{sub}</Text></View>
      <Switch value={!!set[key]} onValueChange={onChange || (v => setSetting(key, v))} accessibilityLabel={label} />
    </View>
  )

  return (
    <ToolScreen navigation={navigation} title="Toolkit" subtitle="Templates, AI shelf, your numbers, how you work">
      <SampleBanner sample={sample} />
      <ChipRow options={[{ key: 'templates', label: 'Templates' }, { key: 'ai', label: 'AI shelf' }, { key: 'numbers', label: 'Numbers' }, { key: 'ways', label: 'Ways of working' }]} value={tab} onChange={setTab} />

      {tab === 'templates' && (
        <View style={{ marginTop: 16, gap: 10 }}>
          <Body secondary>Copy a template into your doc. Dated and named, every time.</Body>
          {TEMPLATES.map(t => (
            <Card key={t.key}>
              <Text style={[st.title, { color: colors.textPrimary }]}>{t.title}</Text>
              <Text style={[st.small, { color: colors.textSecondary }]}>{t.note}</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <Btn label="Preview" kind="secondary" onPress={() => setTpl(t)} style={{ flex: 1 }} />
                <Btn label="Copy" Icon={Copy} onPress={() => copy(t.text)} style={{ flex: 1 }} />
              </View>
            </Card>
          ))}
        </View>
      )}

      {tab === 'ai' && (
        <View style={{ marginTop: 16 }}>
          <Card>
            <Eyebrow>Learn with it, do not skip with it</Eyebrow>
            {AI_SHELF.rules.map((r, i) => <Text key={i} style={[st.rule, { color: colors.textPrimary }]}>{`${i + 1}. ${r}`}</Text>)}
          </Card>
          <View style={{ gap: 10, marginTop: 10 }}>
            {AI_SHELF.tools.map(t => (
              <Card key={t.name}>
                <Text style={[st.title, { color: colors.textPrimary }]}>{t.name}</Text>
                <Text style={[st.k, { color: colors.success }]}>Good for</Text><Text style={[st.small, { color: colors.textPrimary }]}>{t.good}</Text>
                <Text style={[st.k, { color: '#D2833A' }]}>Be careful</Text><Text style={[st.small, { color: colors.textPrimary }]}>{t.careful}</Text>
                <Text style={[st.k, { color: CHART.blue }]}>Try this</Text><Text style={[st.small, { color: colors.textPrimary }]}>{t.example}</Text>
              </Card>
            ))}
          </View>
        </View>
      )}

      {tab === 'numbers' && (
        <View style={{ marginTop: 16 }}>
          <Body secondary>A principle you can measure. Pick a number, set a weekly target, log it each Friday.</Body>
          {s.principles.length === 0 && <View style={{ marginTop: 12 }}><Empty title="No numbers yet" body="Start with three simple ones. Change them any time." actionLabel="Start with three" onAction={addStarterPrinciples} /></View>}
          <View style={{ gap: 10, marginTop: 12 }}>
            {s.principles.map(p => {
              const vals = principleTrend(p)
              const on = principleOnTrack(p)
              return (
                <Card key={p.id}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Text style={[st.title, { color: colors.textPrimary, flex: 1 }]}>{p.text}</Text>
                    {on !== null && <Pill label={on ? 'On track' : 'Not yet'} color={on ? colors.success : '#D2833A'} />}
                  </View>
                  <Text style={[st.small, { color: colors.textSecondary }]}>{p.metric}. Target {p.lowerIsBetter ? 'under' : 'at least'} {p.target} {p.unit}</Text>
                  {vals.length > 1 ? <View style={{ marginTop: 8 }}><AreaChart values={vals} labels={vals.map((_, i) => `W${i + 1}`)} color={on === false ? '#D2833A' : CHART.teal} height={90} /></View> : <Meter value={vals[0] || 0} max={p.target || 1} color={CHART.teal} style={{ marginTop: 10 }} />}
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, alignItems: 'center' }}>
                    <Btn label="Log this week" kind="secondary" onPress={() => { setLogFor(p); setVal('') }} style={{ flex: 1 }} />
                    <TouchableOpacity onPress={() => removePrinciple(p.id)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Delete"><Trash2 size={18} color={colors.textSecondary} strokeWidth={1.8} /></TouchableOpacity>
                  </View>
                  <Text style={[st.small, { color: colors.textSecondary }]}>{weeksTracked(p)} week{weeksTracked(p) === 1 ? '' : 's'} tracked</Text>
                </Card>
              )
            })}
          </View>
          <Btn label="Add my own" Icon={Plus} kind="secondary" onPress={() => setAdding(true)} style={{ marginTop: 14 }} />
        </View>
      )}

      {tab === 'ways' && (
        <View style={{ marginTop: 16 }}>
          <Card>
            <Eyebrow>Ways of working</Eyebrow>
            <Body secondary style={{ marginTop: 6 }}>Options for anyone. Switch on what helps. Only you see this.</Body>
            {row('Extra time on tasks', 'Adds 25% on top of your hour estimates.', 'extraTime')}
            {row('Plain language briefs', 'Shows a short version of project briefs.', 'plain')}
            {row('Captions on calls', 'Reminds you to switch captions on when you join.', 'captions')}
            {row('Quiet hours', `No reminders between ${set.quietStart} and ${set.quietEnd}.`, 'quiet')}
            {row('Morning and Friday nudges', 'A weekday morning nudge and a Friday check-in reminder.', 'remind', remind)}
            <Body secondary style={{ marginTop: 12 }}>Large text and voice typing are in your phone settings and work in the hub too.</Body>
          </Card>
          <Card style={{ marginTop: 10 }}>
            <Eyebrow>Quiet hours</Eyebrow>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Field label="From (24 hour)" value={set.quietStart} onChangeText={v => setSetting('quietStart', v.replace(/[^0-9:]/g, '').slice(0, 5))} style={{ flex: 1 }} />
              <Field label="To" value={set.quietEnd} onChangeText={v => setSetting('quietEnd', v.replace(/[^0-9:]/g, '').slice(0, 5))} style={{ flex: 1 }} />
            </View>
          </Card>
          <Card style={{ marginTop: 10 }}>
            <Eyebrow>Team call link</Eyebrow>
            <Field value={set.callLink} onChangeText={v => setSetting('callLink', v.trim())} placeholder="Paste the link your team uses" autoCapitalize="none" style={{ marginTop: 8 }} />
            <Body secondary>It shows as a Join button on the hub home page.</Body>
          </Card>
          <Section title="Where we talk">
            <Card style={{ paddingVertical: 4 }}>
              {COMMS.rows.map((r, i) => (
                <View key={r.job} style={[st.comm, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
                  <Text style={[st.setT, { color: colors.textPrimary }]}>{r.job}: {r.where}</Text>
                  <Text style={[st.small, { color: colors.textSecondary }]}>{r.rule}</Text>
                </View>
              ))}
            </Card>
          </Section>
        </View>
      )}

      <FormSheet visible={!!tpl} onClose={() => setTpl(null)} title={tpl?.title || ''}>
        <View style={[st.pre, { borderColor: colors.border, backgroundColor: colors.background }]}><Text selectable style={{ fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: colors.textPrimary }}>{tpl?.text}</Text></View>
        <Btn label="Copy" Icon={Copy} onPress={() => copy(tpl.text)} />
      </FormSheet>

      <FormSheet visible={adding} onClose={() => setAdding(false)} title="Add a principle">
        <Field label="The principle" value={draft.text} onChangeText={v => setDraft(d => ({ ...d, text: v }))} placeholder="I finish what I start" />
        <Field label="The number that shows it" value={draft.metric} onChangeText={v => setDraft(d => ({ ...d, metric: v }))} placeholder="Tasks finished a week" />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Field label="Weekly target" value={draft.target} onChangeText={v => setDraft(d => ({ ...d, target: v.replace(/[^0-9.]/g, '') }))} keyboardType="decimal-pad" style={{ flex: 1 }} />
          <Field label="Unit" value={draft.unit} onChangeText={v => setDraft(d => ({ ...d, unit: v }))} placeholder="tasks" style={{ flex: 1 }} />
        </View>
        <Text style={[st.small, { color: colors.textSecondary, marginBottom: 8 }]}>Or start from one of ours:</Text>
        <ChipRow options={PRINCIPLE_STARTERS.map((p, i) => ({ key: String(i), label: p.text }))} value="" onChange={i => { const p = PRINCIPLE_STARTERS[Number(i)]; setDraft({ text: p.text, metric: p.metric, target: String(p.target), unit: p.unit, lowerIsBetter: !!p.lowerIsBetter }) }} />
        <Btn label="Add" disabled={!draft.text.trim() || !draft.metric.trim()} style={{ marginTop: 16 }} onPress={() => { addPrinciple({ text: draft.text.trim(), metric: draft.metric.trim(), target: Number(draft.target) || 1, unit: draft.unit.trim(), lowerIsBetter: draft.lowerIsBetter }); setDraft({ text: '', metric: '', target: '', unit: '', lowerIsBetter: false }); setAdding(false) }} />
      </FormSheet>

      <FormSheet visible={!!logFor} onClose={() => setLogFor(null)} title={logFor?.metric || ''}>
        <Field label={`This week${logFor?.unit ? ` (${logFor.unit})` : ''}`} value={val} onChangeText={v => setVal(v.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" />
        <Btn label="Save" disabled={val === ''} onPress={() => { logPrinciple(logFor.id, val); setLogFor(null) }} />
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  title: { fontFamily: fonts.serif, fontSize: 19 },
  small: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, marginTop: 3 },
  rule: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, marginTop: 8 },
  k: { fontFamily: fonts.sansBold, fontSize: 11, letterSpacing: 0.8, marginTop: 10, textTransform: 'uppercase' },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderTopWidth: StyleSheet.hairlineWidth, marginTop: 4 },
  setT: { fontFamily: fonts.sansSemiBold, fontSize: 14.5 },
  comm: { paddingVertical: 12 },
  pre: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 12 },
})
