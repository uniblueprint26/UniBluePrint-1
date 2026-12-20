import { useMemo } from 'react'
import { View, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import GlassMenu from '../components/blueprint/GlassMenu'
import { buildMenu } from '../constants/blueprintMenu'
import { openSearchResult } from '../constants/searchIndex'
import { useUserType } from '../hooks/useUserType'
import { useFoundationEnabled } from '../hooks/useAppFlags'
import { useMenuRoles } from '../hooks/useMenuRoles'
import { useMenuShortcuts } from '../hooks/useMenuShortcuts'
import { tap } from '../lib/haptics'

// The Home menu: a full screen glass page with search on top and a Close button,
// opened from the menu button at the top left of Home (or by swiping in from the
// left edge). It shows the same list as the Blueprint button sheet, so there is
// one menu to learn. The old narrow side drawer is gone.
export default function SidebarDrawer({ navigation }) {
  const insets = useSafeAreaInsets()
  const { userType } = useUserType()
  const { enabled: foundationOpen } = useFoundationEnabled()
  const roles = useMenuRoles()
  const shortcuts = useMenuShortcuts()
  const sections = useMemo(() => buildMenu(userType, { foundationOpen, roles }), [userType, foundationOpen, roles])

  function open(item) {
    tap()
    openSearchResult(navigation, item, { fromDrawer: true })
    navigation.closeDrawer()
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#182C4E', '#0E1C34']} style={StyleSheet.absoluteFill} />
      <View style={{ flex: 1, paddingTop: insets.top + 12 }}>
        <GlassMenu
          full
          sections={sections}
          shortcuts={shortcuts}
          onOpen={open}
          onClose={() => navigation.closeDrawer()}
          bottomPad={insets.bottom + 24}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0E1C34' },
})
