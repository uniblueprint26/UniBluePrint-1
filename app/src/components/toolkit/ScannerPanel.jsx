import { useRef, useState } from 'react'
import { View, Text, StyleSheet, Platform } from 'react-native'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { Card, Body, Btn, Field } from '../explore/ToolBits'
import { useTheme } from '../../context/ThemeContext'

// Scan a QR code with the camera, or type the code. Typing always works, so
// nobody is stuck if the camera is off or the light is bad. The camera only
// turns on when the person taps "Scan with camera".
export default function ScannerPanel({ onCode, prefix = '', busy = false, placeholder = 'Type the code' }) {
  const { colors } = useTheme()
  const [perm, ask] = useCameraPermissions()
  const [camera, setCamera] = useState(false)
  const [typed, setTyped] = useState('')
  const last = useRef({ v: '', at: 0 })

  function handle(raw) {
    let v = String(raw || '').trim()
    if (prefix && v.toUpperCase().startsWith(prefix)) v = v.slice(prefix.length)
    v = v.trim()
    if (!v) return
    const now = Date.now()
    if (last.current.v === v && now - last.current.at < 4000) return
    last.current = { v, at: now }
    onCode(v)
  }
  async function open() {
    if (!perm?.granted) { const r = await ask(); if (!r?.granted) return }
    setCamera(true)
  }

  return (
    <View>
      {camera && Platform.OS !== 'web' ? (
        <View style={[st.cam, { borderColor: colors.border }]}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={busy ? undefined : e => handle(e.data)}
          />
          <View pointerEvents="none" style={st.frame} />
        </View>
      ) : (
        <Btn label="Scan with camera" onPress={open} disabled={Platform.OS === 'web'} />
      )}
      {camera && <Btn kind="ghost" label="Turn camera off" onPress={() => setCamera(false)} style={{ marginTop: 8 }} />}
      {perm && perm.canAskAgain === false && !perm.granted && <Body secondary style={{ marginTop: 8 }}>The camera is off for this app. You can still type the code below.</Body>}
      <Card style={{ marginTop: 16 }}>
        <Field label="Or type the code" value={typed} onChangeText={v => setTyped(v.toUpperCase().replace(/[^A-Z0-9-]/g, ''))} placeholder={placeholder} autoCapitalize="characters" />
        <Btn label={busy ? 'Checking' : 'Check code'} disabled={busy || typed.length < 4} onPress={() => handle(typed)} />
      </Card>
    </View>
  )
}

const st = StyleSheet.create({
  cam: { height: 320, borderRadius: 20, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, backgroundColor: '#000' },
  frame: { position: 'absolute', top: 50, bottom: 50, left: 50, right: 50, borderWidth: 3, borderColor: 'rgba(255,255,255,0.85)', borderRadius: 18 },
})
