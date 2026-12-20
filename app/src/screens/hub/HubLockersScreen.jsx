import { useEffect, useMemo, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { ToolScreen, Card, Body, Btn, Field, FormSheet, Eyebrow } from '../../components/explore/ToolBits'
import Press from '../../components/ui/Press'
import { Section, SampleBanner, ChipRow, Pill, useHubData } from '../../components/hub/HubBits'
import { Donut, Meter, CHART } from '../../components/hub/Charts'
import { claimLocker, setLockerShelf, releaseLocker, fetchTeam, isSample, sampleTeam } from '../../lib/hubStore'
import { INDUSTRY_CATEGORIES } from '../../constants/courseConnectBoards'
import { fromKey, shortDate } from '../../lib/hubStats'
import { LOCKER_SHELVES } from '../../constants/placementCurriculum'
import { useTheme } from '../../context/ThemeContext'
import { fonts } from '../../constants/theme'

const filled = (l, k) => ((l?.sections || {})[k] || '').trim().length > 20
const pct = l => Math.round((LOCKER_SHELVES.filter(sh => filled(l, sh.key)).length / LOCKER_SHELVES.length) * 100)

export default function HubLockersScreen({ navigation }) {
  const { colors } = useTheme()
  const { s, sample } = useHubData()
  const [tab, setTab] = useState('industry')
  const [open, setOpen] = useState(null)
  const [team, setTeam] = useState([])
  const lockers = s.lockers || {}
  const mine = Object.keys(lockers)
  const locker = open ? lockers[open] : null

  useEffect(() => {
    let off = false
    if (sample || isSample()) { setTeam(sampleTeam()); return }
    fetchTeam().then(r => { if (!off) setTeam(r.rows || []) })
    return () => { off = true }
  }, [sample])

  // Best progress for each industry across the whole team, so gaps are easy to see.
  const cover = useMemo(() => {
    const best = {}
    for (const m of [...team, { data: s }]) {
      for (const [ind, l] of Object.entries(m.data?.lockers || {})) best[ind] = Math.max(best[ind] || 0, pct(l))
    }
    return best
  }, [team, s])
  const done = INDUSTRY_CATEGORIES.filter(i => (cover[i] || 0) >= 100).length
  const started = INDUSTRY_CATEGORIES.filter(i => (cover[i] || 0) > 0).length

  return (
    <ToolScreen navigation={navigation} title="Lockers" subtitle="Research locker for every industry, and yours">
      <SampleBanner sample={sample} />
      <ChipRow options={[{ key: 'industry', label: 'Industry lockers' }, { key: 'me', label: 'My locker' }]} value={tab} onChange={setTab} />

      {tab === 'industry' && (
        <View style={{ marginTop: 16 }}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <Donut value={started} max={INDUSTRY_CATEGORIES.length} color={CHART.teal} label={`${started}/${INDUSTRY_CATEGORIES.length}`} sub="started" />
              <View style={{ flex: 1 }}>
                <Text style={[st.big, { color: colors.textPrimary }]}>{done} finished</Text>
                <Body secondary style={{ marginTop: 4 }}>Each industry has six shelves. Pick one, claim it, and fill it with facts and the date you checked each source.</Body>
              </View>
            </View>
          </Card>

          <Section title="Pick an industry">
            <View style={st.grid}>
              {INDUSTRY_CATEGORIES.map(ind => {
                const p = cover[ind] || 0
                const claimed = !!lockers[ind]
                return (
                  <Press key={ind} style={st.cell} onPress={() => (claimed ? setOpen(ind) : setOpen(`claim:${ind}`))}>
                    <Card style={[{ padding: 12 }, claimed && { borderColor: CHART.teal }]}>
                      <Text style={[st.ind, { color: colors.textPrimary }]}>{ind}</Text>
                      <Meter value={p} color={p >= 100 ? '#22A55B' : CHART.teal} style={{ marginTop: 8 }} />
                      <Text style={[st.small, { color: colors.textSecondary }]}>{claimed ? `You, ${pct(lockers[ind])}%` : p > 0 ? `Team, ${p}%` : 'Not started'}</Text>
                    </Card>
                  </Press>
                )
              })}
            </View>
          </Section>

          {mine.length > 0 && (
            <Section title="My lockers">
              <View style={{ gap: 10 }}>
                {mine.map(ind => (
                  <Press key={ind} onPress={() => setOpen(ind)}>
                    <Card><View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                      <Donut size={56} stroke={7} value={pct(lockers[ind])} color={CHART.teal} />
                      <View style={{ flex: 1 }}><Text style={[st.ind, { color: colors.textPrimary, fontSize: 16 }]}>{ind}</Text><Text style={[st.small, { color: colors.textSecondary }]}>Updated {shortDate(fromKey(lockers[ind].updatedAt || lockers[ind].claimedAt))}</Text></View>
                    </View></Card>
                  </Press>
                ))}
              </View>
            </Section>
          )}
        </View>
      )}

      {tab === 'me' && (
        <View style={{ marginTop: 16, gap: 10 }}>
          <Card>
            <Eyebrow>Your personalisation locker</Eyebrow>
            <Body secondary style={{ marginTop: 6 }}>This is your evidence bank. It holds what you built and learned. Industry lockers hold the research. Together they give industry specific output.</Body>
            <View style={st.stats}>
              <View><Text style={[st.num, { color: colors.textPrimary }]}>{s.evidence.length}</Text><Text style={[st.small, { color: colors.textSecondary }]}>Evidence entries</Text></View>
              <View><Text style={[st.num, { color: colors.textPrimary }]}>{mine.length}</Text><Text style={[st.small, { color: colors.textSecondary }]}>Industry lockers</Text></View>
              <View><Text style={[st.num, { color: colors.textPrimary }]}>{Object.keys(s.skills).filter(k => s.skills[k] >= 3).length}</Text><Text style={[st.small, { color: colors.textSecondary }]}>Strong skills</Text></View>
            </View>
            <Btn label="Open my evidence bank" onPress={() => navigation.navigate('HubEvidence')} style={{ marginTop: 14 }} />
          </Card>
          <Card>
            <Eyebrow>Where this is going</Eyebrow>
            <Body secondary style={{ marginTop: 6 }}>Members have an evidence bank in Foundation too. Your work here uses the same shape, so what students build can feed Foundation locker content for each industry.</Body>
          </Card>
        </View>
      )}

      <FormSheet visible={!!open && open.startsWith('claim:')} onClose={() => setOpen(null)} title={open ? open.replace('claim:', '') : ''}>
        <Body secondary>Claim this industry to research it. Check with your team first so two people do not do the same one by accident.</Body>
        <Btn label="Claim this locker" onPress={() => { const ind = open.replace('claim:', ''); claimLocker(ind); setOpen(ind) }} style={{ marginTop: 14 }} />
      </FormSheet>

      <FormSheet visible={!!open && !open.startsWith('claim:') && !!locker} onClose={() => setOpen(null)} title={open && !open.startsWith('claim:') ? `${open} locker` : ''}>
        {!!locker && (
          <>
            {LOCKER_SHELVES.map(sh => (
              <View key={sh.key} style={{ marginBottom: 4 }}>
                <Field label={sh.label} value={(locker.sections || {})[sh.key] || ''} onChangeText={v => setLockerShelf(open, sh.key, v)} multiline hint={sh.ask} />
              </View>
            ))}
            <Text style={[st.small, { color: colors.textSecondary }]}>A shelf counts as filled at a couple of lines. Facts only, no names of people.</Text>
            <TouchableOpacity onPress={() => { releaseLocker(open); setOpen(null) }} style={{ marginTop: 12 }} accessibilityRole="button"><Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textSecondary }}>Give this locker back</Text></TouchableOpacity>
          </>
        )}
      </FormSheet>
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  big: { fontFamily: fonts.serif, fontSize: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { width: '48.5%' },
  ind: { fontFamily: fonts.sansSemiBold, fontSize: 14.5 },
  small: { fontFamily: fonts.sans, fontSize: 12, marginTop: 4, lineHeight: 16 },
  stats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  num: { fontFamily: fonts.serif, fontSize: 30 },
})
