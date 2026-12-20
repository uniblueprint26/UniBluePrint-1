import { useState } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react-native'
import { ToolScreen, Card, Body, Btn } from '../../components/explore/ToolBits'
import ScannerPanel from '../../components/toolkit/ScannerPanel'
import { SwitchingOn, fmtTime } from '../../components/toolkit/ToolkitBits'
import { checkInTicket, friendly } from '../../lib/coachToolkit'
import { priorityColors as pc, priorityFonts as pf } from '../../constants/priorityTheme'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

// Door staff scan a Priority ticket. The tone is loud and plain so it reads in
// a dark room: green to let in, amber for already used, red for no.
export default function PriorityScanScreen({ navigation }) {
  const { colors } = useTheme()
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null)
  const [missing, setMissing] = useState(false)
  const [count, setCount] = useState(0)

  async function check(code) {
    setBusy(true)
    const r = await checkInTicket(code)
    setBusy(false)
    if (r.missing) return setMissing(true)
    if (r.error) return setRes({ result: 'error', text: friendly(r.error) })
    const row = Array.isArray(r.data) ? r.data[0] : r.data
    if (row?.result === 'ok') setCount(c => c + 1)
    setRes(row || { result: 'unknown' })
  }

  const ok = res?.result === 'ok'
  const warn = res?.result === 'already_used'
  const Icon = ok ? CheckCircle2 : warn ? AlertTriangle : XCircle
  const tone = ok ? '#2FBF71' : warn ? '#E0A030' : '#E2574C'
  const headline = ok ? 'Let them in' : warn ? 'Already used' : res?.result === 'void' ? 'Cancelled ticket' : res?.result === 'unknown' ? 'Not found' : 'Could not check'

  return (
    <ToolScreen navigation={navigation} title="Door check-in" subtitle="Scan Priority tickets">
      <View style={st.brand}>
        <Text style={st.brandEyebrow}>UNIBLUEPRINT PRESENTS</Text>
        <Text style={st.brandTitle}>Priority</Text>
        <Text style={st.brandSub}>{count} in tonight</Text>
      </View>
      {missing ? <SwitchingOn what="Door check-in" /> : res ? (
        <Card style={{ borderColor: tone, borderWidth: 2 }}>
          <View style={st.center}>
            <Icon size={58} color={tone} strokeWidth={1.6} />
            <Text style={[st.head, { color: tone }]}>{headline}</Text>
            {!!res.event_title && <Text style={[st.event, { color: colors.textPrimary }]}>{res.event_title}</Text>}
            {!!res.tier_label && <Body secondary>{res.tier_label}</Body>}
            {warn && !!res.used_at && <Body secondary>Scanned at {fmtTime(res.used_at)}</Body>}
            {res.result === 'unknown' && <Body secondary style={st.c}>That code is not a ticket for an event you work.</Body>}
            {res.result === 'void' && <Body secondary style={st.c}>This ticket was cancelled. Do not let them in.</Body>}
            {res.result === 'error' && <Body secondary style={st.c}>{res.text}</Body>}
          </View>
          <Btn label="Scan the next one" onPress={() => setRes(null)} style={{ marginTop: 18 }} />
        </Card>
      ) : <ScannerPanel onCode={check} prefix="UBP-T:" busy={busy} placeholder="Ticket code" />}
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  brand: { backgroundColor: pc.bg, borderRadius: 18, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: pc.borderStrong },
  brandEyebrow: { fontFamily: pf.sansBold, fontSize: 10.5, letterSpacing: 1.6, color: pc.gold },
  brandTitle: { fontFamily: pf.serif, fontSize: 32, color: pc.textPrimary, marginTop: 4 },
  brandSub: { fontFamily: pf.sansMedium, fontSize: 13, color: pc.textMuted, marginTop: 2 },
  center: { alignItems: 'center', paddingTop: 8 },
  head: { fontFamily: fonts.serif, fontSize: 30, marginTop: 10 },
  event: { fontFamily: fonts.sansSemiBold, fontSize: 16, marginTop: 12, textAlign: 'center' },
  c: { textAlign: 'center', marginTop: 8 },
})
