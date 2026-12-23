import { useNavigation } from '@react-navigation/native'
import { TouchableOpacity, View } from 'react-native'
import { ChevronRight } from 'lucide-react-native'
import SwitchesPanel from '../../components/portals/SwitchesPanel'
import RosterTools from './RosterTools'
import { useTheme } from '../../context/ThemeContext'
import { Card, Txt, Sub, useTone } from './portalKit'

// Founder, Co-Director and Operations tools. Switches first (the same list as the website,
// read from app_flag_defs), then the admin tools that already live in the app.
const TOOLS = {
  founder: [
    ['Admin tools', 'Request queue, ticket lookup, GDPR, spotlight, photos, partner tiers and payouts.', 'FounderPortal'],
    ['Weekly Blueprint', "Manage this week's issue: theme, events, spotlight, coach board and founders' note.", 'WeeklyIssueEditor'],
  ],
  co_director: [
    ['Weekly Blueprint', "Manage this week's issue: theme, events, spotlight, coach board and founders' note.", 'WeeklyIssueEditor'],
  ],
  operations: [
    ['Operations tools', 'Ticket lookup, GDPR requests and the request queue.', 'OperationsPortal'],
    ['Weekly Blueprint', "Manage this week's issue: theme, events, spotlight, coach board and founders' note.", 'WeeklyIssueEditor'],
  ],
}

export default function PortalTools({ hub, flash }) {
  const navigation = useNavigation()
  const { colors } = useTheme()
  const tone = useTone()
  return (
    <>
      <Txt weight="serif" size={28}>Tools</Txt>
      <SwitchesPanel />
      <RosterTools flash={flash || (() => {})} />
      {(TOOLS[hub] || []).map(([title, sub, route]) => (
        <TouchableOpacity key={route} activeOpacity={0.8} onPress={() => navigation.navigate(route)}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ flex: 1 }}><Txt weight="semi" size={15}>{title}</Txt><Sub>{sub}</Sub></View>
              <ChevronRight size={18} color={colors.textSecondary} />
            </View>
          </Card>
        </TouchableOpacity>
      ))}
    </>
  )
}
