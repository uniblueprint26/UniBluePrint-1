import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import UBPLogo from '../../ui/UBPLogo'
import { fonts } from '../../../constants/theme'
import { getPollResults, votePoll } from '../../../lib/weeklyApi'
import { Share2 } from 'lucide-react-native'

// Extras: countdown, poll, divider, space, From UBP tag, share button.

function parts(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return { d: Math.floor(total / 86400), h: Math.floor((total % 86400) / 3600), m: Math.floor((total % 3600) / 60) }
}

export function Countdown({ block, ctx }) {
  const target = Date.parse(block.to)
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(t)
  }, [])
  if (Number.isNaN(target)) return null
  const left = target - now
  if (left <= 0) {
    return block.doneText ? <Text style={{ fontFamily: fonts.serif, fontSize: 22, lineHeight: 28, color: ctx.P.ink, textAlign: 'center' }} accessibilityLiveRegion="polite">{block.doneText}</Text> : null
  }
  const p = parts(left)
  const cells = [['days', p.d], ['hours', p.h], ['mins', p.m]]
  return (
    <View accessible accessibilityLabel={`${block.label || 'Countdown'}. ${p.d} days, ${p.h} hours, ${p.m} minutes.`}>
      {!!block.label && <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: ctx.P.mute, textAlign: 'center', marginBottom: 8 }} maxFontSizeMultiplier={1.3}>{block.label}</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {cells.map(([label, n]) => (
          <View key={label} style={[s.cell, { backgroundColor: ctx.P.surface, borderColor: ctx.P.rule }]}>
            <Text style={{ fontFamily: fonts.serif, fontSize: 34, lineHeight: 40, color: ctx.P.ink, fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.1}>{String(n).padStart(2, '0')}</Text>
            <Text style={{ fontFamily: fonts.sansMedium, fontSize: 11, letterSpacing: 1, color: ctx.P.mute, textTransform: 'uppercase' }} maxFontSizeMultiplier={1.2}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

// Votes are kept per member in the database. The result shows only after the member has voted. If
// the database cannot be reached the reader sees a short message and can try again.
const pollMemory = {}

export function Poll({ block, ctx }) {
  const key = `${ctx.pageId}:${block.id}`
  const memKey = `${ctx.issueId || 'x'}:${key}`
  const [state, setState] = useState(pollMemory[memKey] || null) // { voted, myOption, counts }
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    if (!ctx.issueId || pollMemory[memKey]) return undefined
    getPollResults(ctx.issueId, key).then(r => { if (alive && r) { pollMemory[memKey] = r; setState(r) } })
    return () => { alive = false }
  }, [ctx.issueId, key, memKey])

  async function vote(i) {
    if (busy || (state && state.voted)) return
    setBusy(true)
    setError('')
    const r = ctx.issueId ? await votePoll(ctx.issueId, key, i) : null
    setBusy(false)
    if (!r) { setError('Could not save your vote. Try again.'); return }
    pollMemory[memKey] = r
    setState(r)
  }

  const voted = !!(state && state.voted)
  const counts = voted ? block.options.map((_, i) => Number(state.counts[i]) || 0) : []
  const total = counts.reduce((a, b) => a + b, 0)
  return (
    <View style={[s.poll, { backgroundColor: ctx.P.surface, borderColor: ctx.P.rule }]}>
      <Text accessibilityRole="header" style={{ fontFamily: fonts.serif, fontSize: 20, lineHeight: 26, color: ctx.P.ink }} maxFontSizeMultiplier={1.25}>{block.question}</Text>
      <View style={{ gap: 8, marginTop: 12 }}>
        {block.options.map((opt, i) => {
          const pct = total > 0 ? Math.round((counts[i] / total) * 100) : 0
          const mine = voted && state.myOption === i
          return (
            <TouchableOpacity
              key={i}
              activeOpacity={0.8}
              disabled={voted || busy}
              onPress={() => vote(i)}
              accessibilityRole="button"
              accessibilityState={{ selected: mine, disabled: voted }}
              accessibilityLabel={voted ? `${opt}. ${pct} percent${mine ? '. Your vote' : ''}` : opt}
              style={[s.option, { borderColor: mine ? ctx.P.ink : ctx.P.rule }]}
            >
              {voted && <View style={[s.bar, { width: `${pct}%`, backgroundColor: ctx.P.surfaceStrong }]} />}
              <Text style={{ flex: 1, fontFamily: mine ? fonts.sansSemiBold : fonts.sansMedium, fontSize: 14.5, color: ctx.P.ink }} maxFontSizeMultiplier={1.35}>{opt}</Text>
              {voted && <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: ctx.P.ink }}>{`${pct}%`}</Text>}
            </TouchableOpacity>
          )
        })}
      </View>
      {voted && <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: ctx.P.mute, marginTop: 10 }} accessibilityLiveRegion="polite">{`${total} ${total === 1 ? 'vote' : 'votes'}. Thanks for voting.`}</Text>}
      {!!error && <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12.5, color: ctx.P.ink, marginTop: 10 }} accessibilityLiveRegion="polite">{error}</Text>}
    </View>
  )
}

export function Divider({ block, ctx }) {
  if (block.style === 'dots') {
    return (
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, paddingVertical: 6 }} accessible={false}>
        {[0, 1, 2].map(i => <View key={i} style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: ctx.P.faint }} />)}
      </View>
    )
  }
  return <View style={{ height: StyleSheet.hairlineWidth * 2, backgroundColor: ctx.P.rule }} accessible={false} />
}

export function Spacer({ block }) {
  return <View style={{ height: block.size === 'l' ? 40 : block.size === 's' ? 8 : 20 }} accessible={false} />
}

export function FromUbp({ block, ctx }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} accessible accessibilityLabel={block.label}>
      <UBPLogo height={18} color={ctx.P.mute} />
      <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12, color: ctx.P.mute }} maxFontSizeMultiplier={1.3}>{block.label}</Text>
    </View>
  )
}

export function ShareButton({ block, ctx }) {
  if (!ctx.share) return null
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => ctx.share()}
      accessibilityRole="button"
      accessibilityLabel={block.label}
      style={[s.share, { borderColor: ctx.P.rule }]}
    >
      <Share2 size={16} color={ctx.P.ink} strokeWidth={2.2} />
      <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 14, color: ctx.P.ink }} maxFontSizeMultiplier={1.3}>{block.label}</Text>
    </TouchableOpacity>
  )
}

const s = StyleSheet.create({
  cell: { flex: 1, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', paddingVertical: 12 },
  poll: { borderRadius: 18, borderWidth: 1, padding: 16 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: 12, minHeight: 48, paddingHorizontal: 14, overflow: 'hidden' },
  bar: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  share: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, borderRadius: 14, minHeight: 48 },
})
