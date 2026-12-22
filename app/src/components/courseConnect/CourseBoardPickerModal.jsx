/**
 * CourseBoardPickerModal — the Course Connect "which board?" step of
 * Post to Board. Mirrors campusConnect/BoardPickerModal exactly, but reads
 * from COURSE_BOARDS and includes a Q and A tile that opens the bespoke
 * ask-a-question flow instead of a generic PostFormModal (Q and A is a
 * threaded question→answers shape, not a flat board — see ModuleQAScreen).
 * A separate instance from Campus Connect's picker, per the Phase 5 brief.
 */
import DragSheet from '../ui/DragSheet'
import { Modal, View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { X } from 'lucide-react-native'
import { COURSE_BOARDS } from '../../constants/courseConnectBoards'
import { fonts, spacing, radius } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

const QA_TILE = { key: 'module-qa', title: 'Q and A', icon: '❓', color: '#FDF4FF' }

export default function CourseBoardPickerModal({ visible, onClose, onPick }) {
  const { colors } = useTheme()
  const s = __gs_s(colors)
  const tiles = [...COURSE_BOARDS, QA_TILE]
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <DragSheet onClose={onClose} style={s.sheet}>
          <View style={s.headerRow}>
            <Text style={s.title}>Post to which board?</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }} accessibilityRole="button" accessibilityLabel="Close">
              <X size={18} color={colors.muted} />
            </TouchableOpacity>
          </View>
          <ScrollView style={{ maxHeight: 460 }} showsVerticalScrollIndicator={false}>
            <View style={s.grid}>
              {tiles.map(board => (
                <TouchableOpacity
                  key={board.key}
                  style={[s.tile, { backgroundColor: board.color }]}
                  activeOpacity={0.8}
                  onPress={() => onPick(board)}
                  accessibilityRole="button"
                  accessibilityLabel={`Post to ${board.title}`}
                >
                  {board.Icon
                    ? <board.Icon size={24} color={colors.navy} strokeWidth={1.8} />
                    : <Text style={s.tileIcon}>{board.icon}</Text>}
                  <Text style={s.tileTitle}>{board.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </DragSheet>
      </View>
    </Modal>
  )
}

function __gs_s(colors) {
  return StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22,
    padding: spacing.lg, paddingBottom: 34, maxHeight: '85%',
  },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 },
  title: { fontFamily: fonts.serif, fontSize: 20, color: colors.textPrimary, flex: 1, marginRight: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '31%', borderRadius: radius.card, paddingVertical: 16, paddingHorizontal: 8,
    alignItems: 'center', gap: 8,
  },
  tileIcon: { fontSize: 24 },
  tileTitle: { fontFamily: fonts.sansSemiBold, fontSize: 11.5, color: colors.navy, textAlign: 'center', lineHeight: 15 },
  })
}
