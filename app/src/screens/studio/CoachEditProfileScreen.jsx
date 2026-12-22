import { ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import ScreenHeader from '../../components/ui/ScreenHeader'
import { EditProfileSection } from '../../components/studio/coachStudioParts'
import { coachStudioStyles } from '../../components/studio/coachStudioStyles'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'

// One screen, one job: change your profile. Opened from the Edit profile button
// on a coach's own page. Saving or cancelling goes straight back to the page.
export default function CoachEditProfileScreen({ navigation }) {
  const { colors } = useTheme()
  const styles = coachStudioStyles(colors)
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const back = () => navigation.goBack()
  return (
    <View style={styles.screen}>
      <ScreenHeader variant="navy" onBack={back} backLabel="Back" title="Edit your profile" style={styles.header} titleStyle={styles.headerTitle} />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        style={styles.scrollView}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <EditProfileSection userId={user?.id} startEditing onSaved={back} onCancel={back} />
      </ScrollView>
    </View>
  )
}
