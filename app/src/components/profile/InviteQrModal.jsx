import { Modal, View, Text, TouchableOpacity, Pressable, StyleSheet, Share } from 'react-native'
import { X } from 'lucide-react-native'
import QrCode from '../lifestyle/wallet/QrCode'
import Button from '../ui/Button'
import { fonts, smooth } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

// Shows the person's invite link as a QR code, so a friend next to them can scan it.
// The code sits on a white card in light and dark so phone cameras read it every time.
export default function InviteQrModal({ visible, link, onClose }) {
  const { colors } = useTheme()
  async function share() {
    try { await Share.share({ message: `Join me on UniBlueprint. ${link}` }) } catch { /* cancelled */ }
  }
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.scrim} onPress={onClose} accessibilityLabel="Close" accessibilityRole="button">
        <Pressable style={[s.card, smooth, { backgroundColor: colors.surface }]} onPress={() => {}}>
          <TouchableOpacity style={s.close} onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close">
            <X size={20} color={colors.textSecondary} strokeWidth={1.8} />
          </TouchableOpacity>
          <Text style={[s.title, { color: colors.textPrimary }]}>Scan to join me</Text>
          <Text style={[s.sub, { color: colors.textSecondary }]}>Point a camera at this code to open your invite link.</Text>
          <View style={[s.qr, smooth]}>
            {link ? <QrCode value={link} size={220} color="#10213A" background="#FFFFFF" quiet={2} /> : <Text style={{ color: '#10213A', fontFamily: fonts.sans }}>Link not ready yet</Text>}
          </View>
          <Button label="Share the link instead" variant="secondary" onPress={share} style={{ alignSelf: 'stretch', marginTop: 18 }} />
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const s = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(6,14,28,0.6)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 360, borderRadius: 24, padding: 24, alignItems: 'center' },
  close: { position: 'absolute', right: 14, top: 14, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.serif, fontSize: 24, marginTop: 6 },
  sub: { fontFamily: fonts.sans, fontSize: 14, textAlign: 'center', marginTop: 6, marginBottom: 18 },
  qr: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 10, minHeight: 100, alignItems: 'center', justifyContent: 'center' },
})
