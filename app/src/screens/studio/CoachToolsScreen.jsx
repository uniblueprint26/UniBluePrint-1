import { useCallback, useState } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { Users, CalendarCheck, Clock, Package, Dumbbell, MessageCircleHeart } from 'lucide-react-native'
import { ToolScreen, Card } from '../../components/explore/ToolBits'
import Press from '../../components/ui/Press'
import { PerksList, useMyCoach } from '../../components/toolkit/ToolkitBits'
import { listCoachBookings, listCoachCheckins } from '../../lib/coachToolkit'
import { COACH_PERKS } from '../../constants/perks'
import { fonts } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

// The coach's toolbox: one tile for each job, with a count where something
// is waiting.
export default function CoachToolsScreen({ navigation }) {
  const { colors } = useTheme()
  const { coach } = useMyCoach()
  const [counts, setCounts] = useState({ bookings: 0, checkins: 0 })

  useFocusEffect(useCallback(() => {
    let off = false
    if (!coach?.coach_slug || !coach?.user_id) return
    Promise.all([listCoachBookings(coach.coach_slug), listCoachCheckins(coach.user_id)]).then(([b, c]) => {
      if (off) return
      setCounts({
        bookings: (b.data || []).filter(x => x.status === 'requested').length,
        checkins: (c.data || []).filter(x => x.status === 'answered').length,
      })
    })
    return () => { off = true }
  }, [coach?.coach_slug, coach?.user_id]))

  const tiles = [
    { key: 'CoachBookingsInbox', label: 'Bookings', sub: 'Requests and sessions', Icon: CalendarCheck, n: counts.bookings },
    { key: 'CoachSchedule', label: 'Your hours', sub: 'When you can be booked', Icon: Clock },
    { key: 'CoachClients', label: 'Clients', sub: 'Plans and notes', Icon: Users },
    { key: 'CoachCheckins', label: 'Check-ins', sub: 'Answers to reply to', Icon: MessageCircleHeart, n: counts.checkins },
    { key: 'CoachPackages', label: 'Packages', sub: 'What members can buy', Icon: Package },
    { key: 'CoachExercises', label: 'Exercises', sub: 'Your library', Icon: Dumbbell },
  ]

  return (
    <ToolScreen navigation={navigation} title="Coach tools" subtitle="Everything you need to coach in the app">
      <View style={st.grid}>
        {tiles.map(t => (
          <Press key={t.key} style={st.cell} onPress={() => navigation.navigate(t.key)}>
            <Card style={st.tile}>
              <View style={[st.icon, { backgroundColor: colors.tabFill }]}>
                <t.Icon size={20} color={colors.textPrimary} strokeWidth={1.7} />
                {!!t.n && <View style={st.badge}><Text style={st.badgeText}>{t.n}</Text></View>}
              </View>
              <Text style={[st.label, { color: colors.textPrimary }]}>{t.label}</Text>
              <Text style={[st.sub, { color: colors.textSecondary }]}>{t.sub}</Text>
            </Card>
          </Press>
        ))}
      </View>
      <PerksList perks={COACH_PERKS} title="Your coach perks" />
    </ToolScreen>
  )
}

const st = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cell: { width: '47.8%' },
  tile: { padding: 16 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -4, right: -6, minWidth: 18, height: 18, borderRadius: 10, backgroundColor: '#D4574A', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#fff', fontSize: 11, fontFamily: fonts.sansSemiBold },
  label: { fontFamily: fonts.serif, fontSize: 18, marginTop: 12 },
  sub: { fontFamily: fonts.sans, fontSize: 12.5, marginTop: 3 },
})
