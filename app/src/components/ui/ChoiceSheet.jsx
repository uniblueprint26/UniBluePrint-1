import { useEffect, useState } from 'react'
import { Modal, Platform, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { fonts, smooth } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

// A list of choices from the bottom of the screen. Use this when there can be more than three
// buttons: Android's own pop-up only ever shows three and quietly drops the rest, which hid
// Live from the hold menu on +, and some dashboards from people with several roles.
//
//   showChoices('Make something', [{ text: 'Take', onPress }, ...], { onCancel })
let open = null
export function showChoices(title, options, { onCancel } = {}) { open?.({ title, options, onCancel }) }

export function ChoiceSheetHost() {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const [sheet, setSheet] = useState(null)
  useEffect(() => { open = setSheet; return () => { open = null } }, [])
  const cancel = () => { setSheet(null); sheet?.onCancel?.() }
  // iOS will not show the next pop-up while this one is still sliding away.
  const pick = o => { setSheet(null); setTimeout(() => o.onPress?.(), Platform.OS === 'ios' ? 350 : 0) }
  return (
    <Modal visible={!!sheet} transparent animationType="fade" onRequestClose={cancel}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable onPress={cancel} accessibilityRole="button" accessibilityLabel="Close" style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.45)' }} />
        <View style={[{ backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 16, paddingTop: 20, paddingBottom: insets.bottom + 14, maxHeight: '80%' }, smooth]}>
          <Text accessibilityRole="header" style={{ fontFamily: fonts.serif, fontSize: 21, color: colors.textPrimary, marginBottom: 8, paddingHorizontal: 4 }}>{sheet?.title}</Text>
          <ScrollView style={{ flexGrow: 0 }}>
            {(sheet?.options || []).map((o, i) => (
              <TouchableOpacity key={`${o.text}-${i}`} onPress={() => pick(o)} activeOpacity={0.7} accessibilityRole="button"
                style={{ minHeight: 52, justifyContent: 'center', paddingHorizontal: 4, borderTopWidth: 1, borderTopColor: colors.border }}>
                <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15.5, color: o.style === 'destructive' ? colors.destructive : colors.textPrimary }}>{o.text}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity onPress={cancel} activeOpacity={0.8} accessibilityRole="button" style={[{ marginTop: 12, height: 48, borderRadius: 14, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }, smooth]}>
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  )
}
