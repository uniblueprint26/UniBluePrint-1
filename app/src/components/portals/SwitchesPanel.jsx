import { useCallback, useEffect, useState } from 'react'
import { View, Text, StyleSheet, Switch, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native'
import Card from '../ui/Card'
import { fonts, spacing, radius } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { refreshAppFlags, listSwitchStates } from '../../hooks/useAppFlags'

// Founder and Operations: every remote switch, in plain words. The list comes from the
// app_flag_defs table, so a switch added in the database shows up here with no new build.
// Changes go through the set_app_flag function, which only these roles can call.
//
// Timestamps are typed as "2027-01-04 09:00" in Dublin time.

function offsetMinutes(ms) {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Dublin', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, x.value]))
  return Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - ms) / 60000)
}
function typedToIso(text) {
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})$/.exec(String(text).trim())
  if (!m) return null
  const guess = Date.parse(`${m[1]}T${m[2]}:00Z`)
  if (Number.isNaN(guess)) return null
  return new Date(guess - offsetMinutes(guess) * 60000).toISOString()
}
function isoToTyped(iso) {
  const t = Date.parse(iso || '')
  if (Number.isNaN(t)) return ''
  return new Date(t + offsetMinutes(t) * 60000).toISOString().slice(0, 16).replace('T', ' ')
}

const CONFIRM = {
  foundation_ordering_enabled: (on) => (on
    ? 'Open Foundation ordering on the website? Members can pay straight away. Orders before the production start date wait in the queue.'
    : 'Close Foundation ordering? The website goes back to "Ordering opens in January".'),
  foundation_visible: (on) => (on ? 'Show Foundation in the apps?' : 'Hide Foundation in the iPhone and Android apps?'),
  coming_soon_tiles: (on) => (on ? 'Show the coming soon tiles in the app?' : 'Hide the coming soon tiles in the app?'),
  kobo_visible: (on) => (on ? 'Show the Kobo card on Explore? Only do this once Kobo has agreed in writing.' : 'Hide the Kobo card on Explore?'),
  partner_follow_enabled: (on) => (on ? 'Turn on Follow on partner and coach profiles? The follow table must be live first.' : 'Turn off Follow on partner and coach profiles?'),
  priority_enabled: (on) => (on ? 'Turn on Priority events? Payments and payouts must be tested first.' : 'Turn off Priority events?'),
  awards_results_visible: (on) => (on ? 'Make the Awards results public?' : 'Hide the Awards results?'),
}

// Bool switches that are on when nothing is saved. Used so the toggle shows what members get.
const DEFAULT_ON = new Set(['foundation_visible', 'example_tutors_visible', 'example_listings_visible'])
function effective(vals, key) {
  return typeof vals[key] === 'boolean' ? vals[key] : DEFAULT_ON.has(key)
}

export default function SwitchesPanel() {
  const { colors } = useTheme()
  const { isFounder } = useAuth()
  const styles = makeStyles(colors)
  const [defs, setDefs] = useState(null)
  const [vals, setVals] = useState({})
  const [drafts, setDrafts] = useState({})
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [summary, setSummary] = useState(null)
  const [check, setCheck] = useState(null)

  async function runSelfCheck() {
    setCheck({ running: true })
    await refreshAppFlags({ force: true })
    setCheck(listSwitchStates())
  }

  const load = useCallback(async () => {
    setError('')
    const [d, v, s] = await Promise.all([
      supabase.from('app_flag_defs').select('*').order('grp').order('sort_order'),
      supabase.from('app_flags').select('key, value'),
      supabase.rpc('foundation_queue_summary'),
    ])
    if (d.error) { setError('Could not load the switches.'); setDefs([]); return }
    setDefs(d.data || [])
    setVals(Object.fromEntries((v.data || []).map((r) => [r.key, r.value])))
    setSummary(Array.isArray(s.data) ? s.data[0] : s.data || null)
  }, [])
  useEffect(() => { load() }, [load])

  async function save(def, value) {
    setBusy(def.key); setError('')
    const { error: err } = await supabase.rpc('set_app_flag', { p_key: def.key, p_value: value })
    setBusy('')
    if (err) { setError(err.message || 'Could not save.'); return }
    setVals((o) => ({ ...o, [def.key]: value }))
    setDrafts((o) => { const n = { ...o }; delete n[def.key]; return n })
    refreshAppFlags({ force: true })
    load()
  }
  function flip(def) {
    const next = !effective(vals, def.key)
    const ask = CONFIRM[def.key]
    if (!ask) { save(def, next); return }
    Alert.alert('Change this switch?', ask(next), [
      { text: 'Cancel', style: 'cancel' },
      { text: next ? 'Turn on' : 'Turn off', onPress: () => save(def, next) },
    ])
  }

  if (!defs) return <Card><View style={styles.row}><ActivityIndicator color={colors.textPrimary} /></View></Card>

  const groups = {}
  defs.forEach((d) => { (groups[d.grp] = groups[d.grp] || []).push(d) })

  return (
    <View>
      {summary ? (
        <Card style={{ marginBottom: spacing.md }}>
          <Text style={styles.help}>
            Foundation ordering is {summary.ordering_open ? 'open' : 'closed'}.{' '}
            {Number(summary.held_orders) > 0
              ? `${summary.held_orders} paid order${Number(summary.held_orders) === 1 ? ' is' : 's are'} waiting in the queue.`
              : 'No paid orders are waiting.'}
          </Text>
        </Card>
      ) : null}
      {error ? <Text style={styles.err}>{error}</Text> : null}
      {Object.entries(groups).map(([grp, list]) => (
        <View key={grp} style={{ marginBottom: spacing.md }}>
          <Text style={styles.group}>{grp.toUpperCase()}</Text>
          <Card>
            {list.map((def, i) => (
              <View key={def.key} style={[styles.row, i > 0 && styles.divider]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>{def.label}</Text>
                  {def.help ? <Text style={styles.help}>{def.help}</Text> : null}
                  {def.kind !== 'bool' ? (
                    <View style={styles.inputRow}>
                      <TextInput
                        accessibilityLabel={def.label}
                        value={drafts[def.key] ?? (def.kind === 'timestamp' ? isoToTyped(vals[def.key]) : String(vals[def.key] ?? ''))}
                        onChangeText={(t) => setDrafts((o) => ({ ...o, [def.key]: t }))}
                        placeholder={def.kind === 'timestamp' ? '2027-01-04 09:00' : def.kind === 'date' ? '2027-01-31' : ''}
                        placeholderTextColor={colors.muted}
                        autoCapitalize="none"
                        style={styles.input}
                      />
                      <TouchableOpacity
                        accessibilityRole="button"
                        disabled={busy === def.key || drafts[def.key] === undefined}
                        style={[styles.save, (busy === def.key || drafts[def.key] === undefined) && { opacity: 0.5 }]}
                        onPress={() => {
                          const raw = drafts[def.key]
                          const out = def.kind === 'timestamp' ? typedToIso(raw) : String(raw).trim()
                          if (!out) { setError('Check the date. Use 2027-01-04 09:00 (Dublin time).'); return }
                          save(def, out)
                        }}
                      >
                        <Text style={styles.saveText}>Save</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
                {def.kind === 'bool' ? (
                  <Switch
                    accessibilityLabel={def.label}
                    value={effective(vals, def.key)}
                    disabled={busy === def.key}
                    onValueChange={() => flip(def)}
                  />
                ) : null}
              </View>
            ))}
          </Card>
        </View>
      ))}
      {isFounder ? (
        <View style={{ marginBottom: spacing.md }}>
          <Text style={styles.group}>SWITCHES SELF CHECK</Text>
          <Card>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.help}>Reads every switch the way the app does and shows what members get. A switch marked default is not saved in the database, so the safe default applies.</Text>
                <TouchableOpacity accessibilityRole="button" style={[styles.save, { alignSelf: 'flex-start', marginTop: 10 }]} onPress={runSelfCheck} disabled={check?.running}>
                  <Text style={styles.saveText}>{check?.running ? 'Checking' : 'Run self check'}</Text>
                </TouchableOpacity>
              </View>
            </View>
            {check && !check.running ? (
              <View>
                {!check.loaded ? <Text style={[styles.help, styles.divider, { padding: 14 }]}>The app could not read the switches. Every switch is showing its safe default.</Text> : null}
                {check.rows.map((r) => (
                  <View key={r.key} style={[styles.row, styles.divider]}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.label}>{r.label}</Text>
                      <Text style={styles.help}>
                        {r.kind === 'bool' ? (r.value ? 'On' : 'Off') : String(r.value ?? 'Not set')}
                        {` (${r.source})`}
                        {r.server ? ', read by the server' : ''}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}
          </Card>
        </View>
      ) : null}
    </View>
  )
}

function makeStyles(colors) {
  return StyleSheet.create({
    group: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.muted, letterSpacing: 0.8, marginBottom: 8 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
    divider: { borderTopWidth: 1, borderTopColor: 'rgba(30,58,95,0.08)' },
    label: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
    help: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, lineHeight: 17, marginTop: 3 },
    err: { fontFamily: fonts.sansMedium, fontSize: 12.5, color: '#DC2626', marginBottom: 10 },
    inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
    input: {
      flex: 1, minHeight: 44, borderRadius: radius.button, borderWidth: 1, borderColor: 'rgba(30,58,95,0.15)',
      paddingHorizontal: 12, fontFamily: fonts.sans, fontSize: 14, color: colors.textPrimary,
    },
    save: { minHeight: 44, paddingHorizontal: 16, borderRadius: radius.button, backgroundColor: colors.accentBg, alignItems: 'center', justifyContent: 'center' },
    saveText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  })
}
