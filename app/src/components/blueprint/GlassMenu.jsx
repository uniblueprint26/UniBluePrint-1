import { useMemo, useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { Search, X, Plus, Check, Star, ChevronDown, ChevronRight } from 'lucide-react-native'
import { fonts } from '../../constants/theme'
import { flattenMenu, searchMenu, MAX_SHORTCUTS } from '../../constants/blueprintMenu'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { tap } from '../../lib/haptics'
import { STRIP_PARTNERS } from '../../constants/exploreCatalog'
import { PartnerMark } from '../explore/ExploreParts'

const OPEN_BY_DEFAULT = ['blueprints', 'partners']

// The look shared by the Blueprint button sheet and the full screen Home menu:
// translucent navy glass with cream text. It is always navy, in light and dark,
// so the same colours work in both.
const GLASS = {
  text: '#F5F0E8',
  textDim: 'rgba(245,240,232,0.66)',
  tile: 'rgba(245,240,232,0.10)',
  line: 'rgba(245,240,232,0.14)',
  field: 'rgba(245,240,232,0.12)',
  accent: '#9DB9E3',
}

// Pillar navy and purple vanish on navy glass, so use light tints of the same hues.
const TINT = { foundation: '#9DB9E3', elevation: '#C3B4F5', lifestyle: '#F2909F', campus: '#EBA07C', compass: '#9DB9E3' }

function ItemIcon({ item, size = 20 }) {
  // Partners wear their own logo, not a generic icon.
  const partner = item.partnerKey ? STRIP_PARTNERS.find(p => p.key === item.partnerKey) : null
  if (partner) return <PartnerMark partner={partner} size={Math.round(size * 1.8)} />
  const color = (item.pillar && TINT[item.pillar]) || GLASS.text
  const Icon = item.Icon
  return <Icon size={size} color={color} strokeWidth={1.8} />
}

function Enter({ index, reduced, children, style }) {
  if (reduced) return <View style={style}>{children}</View>
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 14) * 28).duration(240)} style={style}>
      {children}
    </Animated.View>
  )
}

function ShortcutTile({ item, onPress, onLong }) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      onLongPress={onLong}
      accessibilityRole="button"
      accessibilityLabel={item.label}
      accessibilityHint="Hold to remove from your shortcuts"
      style={styles.shortcut}
    >
      <View style={styles.shortcutIcon}><ItemIcon item={item} size={24} /></View>
      <Text style={styles.shortcutLabel} numberOfLines={2} maxFontSizeMultiplier={1.3}>{item.label}</Text>
    </TouchableOpacity>
  )
}

function Row({ item, picking, pinned, onPress, onToggle, sub }) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={picking ? onToggle : onPress}
      accessibilityRole={picking ? 'checkbox' : 'button'}
      accessibilityState={picking ? { checked: pinned } : undefined}
      accessibilityLabel={item.label}
      style={styles.row}
    >
      <View style={styles.rowIcon}><ItemIcon item={item} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel} numberOfLines={1} maxFontSizeMultiplier={1.3}>{item.label}</Text>
        {!!sub && <Text style={styles.rowSub} numberOfLines={1} maxFontSizeMultiplier={1.3}>{sub}</Text>}
      </View>
      {picking ? (
        <View style={[styles.check, pinned && styles.checkOn]}>
          {pinned && <Check size={14} color="#10213A" strokeWidth={2.6} />}
        </View>
      ) : (
        <TouchableOpacity
          onPress={() => { tap(); onToggle() }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={pinned ? `Remove ${item.label} from shortcuts` : `Add ${item.label} to shortcuts`}
          style={styles.star}
        >
          <Star size={17} color={pinned ? '#9DB9E3' : GLASS.textDim} fill={pinned ? '#9DB9E3' : 'none'} strokeWidth={1.8} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  )
}

// Search, your shortcuts (three to start, with a plus to add more) and the full
// list of sections. `onOpen(item)` is called with something openSearchResult can open.
export default function GlassMenu({ sections, shortcuts, onOpen, onClose, full = false, bottomPad = 24, onPullDown }) {
  const reduced = useReducedMotion()
  const [q, setQ] = useState('')
  const [picking, setPicking] = useState(false)
  // Sections fold away so the list is short. Blueprints and Our partners start open.
  const [openMap, setOpenMap] = useState({})
  const isOpen = key => picking || (openMap[key] ?? OPEN_BY_DEFAULT.includes(key))
  const toggleSection = key => setOpenMap(m => ({ ...m, [key]: !(m[key] ?? OPEN_BY_DEFAULT.includes(key)) }))
  const flat = useMemo(() => flattenMenu(sections), [sections])
  const byKey = useMemo(() => Object.fromEntries(flat.map(i => [i.key, i])), [flat])
  const pinnedItems = shortcuts.keys.map(k => byKey[k]).filter(Boolean)
  const found = useMemo(() => searchMenu(q, flat), [q, flat])
  const searching = !!q.trim()
  const full_ = pinnedItems.length >= MAX_SHORTCUTS
  let n = 0

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.top}>
        <View style={styles.field}>
          <Search size={18} color={GLASS.textDim} strokeWidth={1.9} />
          <TextInput
            style={styles.input}
            value={q}
            onChangeText={setQ}
            placeholder="Search UniBlueprint"
            placeholderTextColor={GLASS.textDim}
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel="Search UniBlueprint"
            maxFontSizeMultiplier={1.3}
          />
          {!!q && (
            <TouchableOpacity onPress={() => setQ('')} hitSlop={14} accessibilityRole="button" accessibilityLabel="Clear search">
              <X size={18} color={GLASS.textDim} strokeWidth={1.9} />
            </TouchableOpacity>
          )}
        </View>
        {full && (
          <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel="Close menu" style={styles.close} hitSlop={8}>
            <Text style={styles.closeText} maxFontSizeMultiplier={1.3}>Close</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces
        alwaysBounceVertical
        onScrollEndDrag={onPullDown ? (e => { if (e.nativeEvent.contentOffset.y < -60) onPullDown() }) : undefined}
      >
        {searching ? (
          <View>
            {found.items.length === 0 && found.more.length === 0 && (
              <Text style={styles.empty} maxFontSizeMultiplier={1.3}>Nothing found. Try a shorter word.</Text>
            )}
            {found.items.map(item => (
              <Row key={item.key} item={item} sub={item.section} pinned={shortcuts.keys.includes(item.key)} onPress={() => onOpen(item)} onToggle={() => shortcuts.toggle(item.key)} />
            ))}
            {found.more.length > 0 && <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.3}>More from the app</Text>}
            {found.more.map(e => (
              <TouchableOpacity key={e.id} onPress={() => onOpen(e)} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={e.path.join(', ')} style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowLabel} numberOfLines={1} maxFontSizeMultiplier={1.3}>{e.title}</Text>
                  <Text style={styles.rowSub} numberOfLines={1} maxFontSizeMultiplier={1.3}>{e.trail.join(' › ')}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View>
            <Enter index={n++} reduced={reduced}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.3}>{picking ? 'Pick your shortcuts' : 'Your shortcuts'}</Text>
                {picking && (
                  <TouchableOpacity onPress={() => setPicking(false)} accessibilityRole="button" accessibilityLabel="Done picking shortcuts" hitSlop={10}>
                    <Text style={styles.done} maxFontSizeMultiplier={1.3}>Done</Text>
                  </TouchableOpacity>
                )}
              </View>
              <View style={styles.shortcutRow}>
                {pinnedItems.map(item => (
                  <ShortcutTile key={item.key} item={item} onPress={() => onOpen(item)} onLong={() => shortcuts.toggle(item.key)} />
                ))}
                {!full_ && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => { tap(); setPicking(p => !p) }}
                    accessibilityRole="button"
                    accessibilityLabel="Add a shortcut"
                    style={styles.shortcut}
                  >
                    <View style={[styles.shortcutIcon, styles.addTile]}><Plus size={22} color={GLASS.textDim} strokeWidth={1.8} /></View>
                    <Text style={[styles.shortcutLabel, { color: GLASS.textDim }]} maxFontSizeMultiplier={1.3}>Add</Text>
                  </TouchableOpacity>
                )}
              </View>
              {picking && <Text style={styles.hint} maxFontSizeMultiplier={1.3}>Tick the ones you want. You can have up to {MAX_SHORTCUTS}.</Text>}
            </Enter>

            {sections.map(section => (
              <Enter key={section.key} index={n++} reduced={reduced}>
                <TouchableOpacity
                  onPress={() => { tap(); toggleSection(section.key) }}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isOpen(section.key) }}
                  accessibilityLabel={`${section.title}, ${section.items.length} items`}
                  style={styles.sectionBtn}
                >
                  <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 0, flex: 1 }]} maxFontSizeMultiplier={1.3}>{section.title}</Text>
                  <Text style={styles.sectionCount} maxFontSizeMultiplier={1.3}>{section.items.length}</Text>
                  {isOpen(section.key) ? <ChevronDown size={16} color={GLASS.textDim} strokeWidth={2} /> : <ChevronRight size={16} color={GLASS.textDim} strokeWidth={2} />}
                </TouchableOpacity>
                {isOpen(section.key) && section.items.map(item => {
                  const pinned = shortcuts.keys.includes(item.key)
                  return (
                    <Row
                      key={item.key}
                      item={item}
                      picking={picking}
                      pinned={pinned}
                      onPress={() => onOpen(item)}
                      onToggle={() => { if (!pinned && full_) return; shortcuts.toggle(item.key) }}
                    />
                  )
                })}
              </Enter>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingBottom: 12 },
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, height: 46, borderRadius: 16, paddingHorizontal: 14, backgroundColor: GLASS.field },
  input: { flex: 1, fontFamily: fonts.sans, fontSize: 16, paddingVertical: 0, color: GLASS.text },
  close: { minHeight: 44, justifyContent: 'center' },
  closeText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: GLASS.text },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontFamily: fonts.sansSemiBold, fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase', color: GLASS.textDim, marginTop: 20, marginBottom: 8 },
  done: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: GLASS.accent, marginTop: 12 },
  hint: { fontFamily: fonts.sans, fontSize: 13, color: GLASS.textDim, marginTop: 10 },
  shortcutRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  shortcut: { width: 78, alignItems: 'center', gap: 6, paddingVertical: 4 },
  shortcutIcon: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: GLASS.tile, borderWidth: StyleSheet.hairlineWidth, borderColor: GLASS.line },
  addTile: { borderStyle: 'dashed', backgroundColor: 'transparent' },
  shortcutLabel: { fontFamily: fonts.sansMedium, fontSize: 12, textAlign: 'center', color: GLASS.text },
  sectionBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, paddingVertical: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: GLASS.line },
  sectionCount: { fontFamily: fonts.sans, fontSize: 12, color: GLASS.textDim },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, paddingVertical: 4 },
  rowIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: GLASS.tile, overflow: 'hidden' },
  rowLabel: { fontFamily: fonts.sansMedium, fontSize: 15, color: GLASS.text },
  rowSub: { fontFamily: fonts.sans, fontSize: 12.5, color: GLASS.textDim, marginTop: 1 },
  star: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: GLASS.textDim, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  checkOn: { backgroundColor: '#9DB9E3', borderColor: '#9DB9E3' },
  empty: { fontFamily: fonts.sans, fontSize: 15, color: GLASS.textDim, paddingVertical: 24, textAlign: 'center' },
})
