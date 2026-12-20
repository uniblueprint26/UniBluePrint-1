import { useCallback, useState } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { ChevronRight } from 'lucide-react-native'
import { ToolScreen, Card, Body } from '../../components/explore/ToolBits'
import Press from '../../components/ui/Press'
import { Busy, SwitchingOn, Empty, fmtDay } from '../../components/toolkit/ToolkitBits'
import { getMyClients } from '../../lib/coachToolkit'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

export default function CoachClientsScreen({ navigation }) {
  const { colors } = useTheme()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)
  useFocusEffect(useCallback(() => {
    let off = false
    getMyClients().then(r => { if (!off) { setRows(r.data || []); setMissing(r.missing); setLoading(false) } })
    return () => { off = true }
  }, []))
  return (
    <ToolScreen navigation={navigation} title="Clients" subtitle="Everyone you work with">
      {loading ? <Busy /> : missing ? <SwitchingOn what="Your client list" /> : rows.length === 0 ? (
        <Empty title="No clients yet" body="When someone books you, they show up here. Then you can set them a plan and check in." />
      ) : rows.map(c => (
        <Press key={c.client_id} onPress={() => navigation.navigate('CoachClient', { clientId: c.client_id, name: c.display_name })}>
          <Card style={st.row}>
            <View style={[st.avatar, { backgroundColor: colors.tabFill }]}>
              <Text style={[st.initial, { color: colors.textPrimary }]}>{(c.display_name || 'M').trim().charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[st.name, { color: colors.textPrimary }]}>{c.display_name}</Text>
              <Body secondary>{Number(c.sessions) || 0} confirmed {Number(c.sessions) === 1 ? 'session' : 'sessions'}{c.last_seen ? `, last ${fmtDay(c.last_seen)}` : ''}</Body>
            </View>
            <ChevronRight size={18} color={colors.textTertiary} />
          </Card>
        </Press>
      ))}
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: fonts.serif, fontSize: 18 },
  name: { fontFamily: fonts.sansSemiBold, fontSize: 15.5 },
})
