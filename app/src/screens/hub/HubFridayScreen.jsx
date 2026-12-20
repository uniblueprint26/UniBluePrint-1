import { useState } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { ToolScreen, Card, Body, Btn, Field } from '../../components/explore/ToolBits'
import { Section, SampleBanner, ChipRow, Empty, useHubData } from '../../components/hub/HubBits'
import { AreaChart, CHART } from '../../components/hub/Charts'
import { addFriday } from '../../lib/hubStore'
import { weekKey, fromKey, shortDate } from '../../lib/hubStats'
import { MOODS } from '../../constants/placementCurriculum'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

export default function HubFridayScreen({ navigation }) {
  const { colors } = useTheme()
  const { s, sample } = useHubData()
  const wk = weekKey()
  const mine = s.friday.find(f => f.week === wk)
  const shippedTasks = s.tasks.filter(t => t.week === wk && t.status === 'done').map(t => t.title)
  const blockedTasks = s.tasks.filter(t => t.week === wk && t.status === 'blocked').map(t => t.title)
  const [f, setF] = useState({
    shipped: mine?.shipped || (shippedTasks.length ? `Finished: ${shippedTasks.join(', ')}.` : ''),
    blocked: mine?.blocked || (blockedTasks.length ? `Stuck on: ${blockedTasks.join(', ')}.` : ''),
    next: mine?.next || '', mood: String(mine?.mood ?? 2),
  })
  const [saved, setSaved] = useState(false)
  const history = [...s.friday].sort((a, b) => (a.week < b.week ? -1 : 1))
  const moods = history.slice(-8)

  return (
    <ToolScreen navigation={navigation} title="Friday check-in" subtitle="Two minutes. What shipped, what blocked you, what next">
      <SampleBanner sample={sample} />
      <Card>
        <Field label="What shipped" value={f.shipped} onChangeText={v => setF(x => ({ ...x, shipped: v }))} multiline />
        <Field label="What blocked you" value={f.blocked} onChangeText={v => setF(x => ({ ...x, blocked: v }))} multiline />
        <Field label="What you want next" value={f.next} onChangeText={v => setF(x => ({ ...x, next: v }))} multiline />
        <Text style={[st.lbl, { color: colors.textSecondary }]}>How was the week</Text>
        <ChipRow options={MOODS.map((m, i) => ({ key: String(i), label: m }))} value={f.mood} onChange={m => setF(x => ({ ...x, mood: m }))} />
        <Btn label={mine || saved ? 'Update check-in' : 'Save check-in'} onPress={() => { addFriday({ shipped: f.shipped.trim(), blocked: f.blocked.trim(), next: f.next.trim(), mood: Number(f.mood) }); setSaved(true) }} style={{ marginTop: 16 }} />
        {(mine || saved) && <Body secondary style={{ marginTop: 10 }}>Saved for this week. Thank you.</Body>}
      </Card>

      {moods.length > 1 && (
        <Card style={{ marginTop: 10 }}>
          <Text style={[st.t, { color: colors.textPrimary }]}>How your weeks felt</Text>
          <AreaChart values={moods.map(m => m.mood + 1)} labels={moods.map(m => shortDate(fromKey(m.week)))} max={4.4} color={CHART.rose} />
          <Text style={[st.small, { color: colors.textSecondary }]}>1 is Tough. 4 is Great.</Text>
        </Card>
      )}

      <Section title="Past weeks">
        {history.length === 0 ? <Empty title="Nothing yet" body="Your first one is the one above." /> : (
          <View style={{ gap: 10 }}>
            {[...history].reverse().map(h => (
              <Card key={h.id}>
                <Text style={[st.t, { color: colors.textPrimary }]}>Week of {shortDate(fromKey(h.week))}, {MOODS[h.mood] || 'Okay'}</Text>
                {!!h.shipped && <Text style={[st.small, { color: colors.textPrimary }]}>Shipped: {h.shipped}</Text>}
                {!!h.blocked && <Text style={[st.small, { color: colors.textPrimary }]}>Blocked: {h.blocked}</Text>}
                {!!h.next && <Text style={[st.small, { color: colors.textPrimary }]}>Next: {h.next}</Text>}
              </Card>
            ))}
          </View>
        )}
      </Section>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  lbl: { fontFamily: fonts.sansSemiBold, fontSize: 12, letterSpacing: 0.4, marginTop: 6, marginBottom: 8 },
  t: { fontFamily: fonts.sansSemiBold, fontSize: 14.5, marginBottom: 4 },
  small: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, marginTop: 4 },
})
