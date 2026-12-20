import { useState } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react-native'
import Image from '../../components/ui/Img'
import { ToolScreen, Card, Body, Btn } from '../../components/explore/ToolBits'
import ScannerPanel from '../../components/toolkit/ScannerPanel'
import { SwitchingOn } from '../../components/toolkit/ToolkitBits'
import { redeemPass, offerWords, friendly } from '../../lib/coachToolkit'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

// A partner scans a member's pass. The result is big and plain so it can be
// read at a glance across a counter.
export default function PartnerScanScreen({ navigation }) {
  const { colors } = useTheme()
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null)
  const [missing, setMissing] = useState(false)

  async function check(code) {
    setBusy(true)
    const r = await redeemPass(code)
    setBusy(false)
    if (r.missing) return setMissing(true)
    if (r.error) return setRes({ result: 'error', text: friendly(r.error) })
    setRes(Array.isArray(r.data) ? r.data[0] : r.data)
  }

  const ok = res?.result === 'ok'
  const warn = res?.result === 'already_used' || res?.result === 'expired'
  const Icon = ok ? CheckCircle2 : warn ? AlertTriangle : XCircle
  const tone = ok ? '#1E8F7A' : warn ? '#B7791F' : '#D4574A'
  const headline = ok ? 'Good to go' : res?.result === 'already_used' ? 'Already used' : res?.result === 'expired' ? 'Expired' : res?.result === 'unknown' ? 'Not found' : 'Could not check'

  return (
    <ToolScreen navigation={navigation} title="Scan a pass" subtitle="Check a member's offer">
      {missing ? <SwitchingOn what="Scanning passes" /> : (
        <>
          {res ? (
            <Card style={{ borderColor: tone, borderWidth: 2 }}>
              <View style={st.center}>
                <Icon size={54} color={tone} strokeWidth={1.6} />
                <Text style={[st.head, { color: tone }]}>{headline}</Text>
                {res.result === 'unknown' && <Body secondary style={st.c}>That code does not match one of your offers.</Body>}
                {res.result === 'error' && <Body secondary style={st.c}>{res.text}</Body>}
                {!!res.offer_label && <Text style={[st.offer, { color: colors.textPrimary }]}>{res.offer_label}</Text>}
                {!!res.kind && <Body secondary>{offerWords(res)}</Body>}
                {!!res.member_name && (
                  <View style={st.who}>
                    {!!res.member_photo && <Image source={{ uri: res.member_photo }} style={st.avatar} />}
                    <Text style={[st.name, { color: colors.textPrimary }]}>{res.member_name}</Text>
                  </View>
                )}
                {res.result === 'already_used' && !!res.used_at && <Body secondary>Used at {new Date(res.used_at).toLocaleTimeString('en-IE', { hour: 'numeric', minute: '2-digit' })}</Body>}
                {ok && <Body secondary style={st.c}>Check the name matches the person in front of you.</Body>}
              </View>
              <Btn label="Scan the next one" onPress={() => setRes(null)} style={{ marginTop: 18 }} />
            </Card>
          ) : <ScannerPanel onCode={check} prefix="UBP:" busy={busy} placeholder="Ten letters and numbers" />}
        </>
      )}
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  center: { alignItems: 'center', paddingTop: 8 },
  head: { fontFamily: fonts.serif, fontSize: 28, marginTop: 10 },
  offer: { fontFamily: fonts.sansSemiBold, fontSize: 18, marginTop: 14, textAlign: 'center' },
  who: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  name: { fontFamily: fonts.sansSemiBold, fontSize: 18 },
  c: { textAlign: 'center', marginTop: 8 },
})
