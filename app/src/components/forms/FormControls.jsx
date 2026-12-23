import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native'
import { Plus, X } from 'lucide-react-native'
import { fonts, radius } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'

// Shared, minimal form primitives for native question flows (CV Optimisation and,
// following the same pattern, the other 7 Foundation Blueprint services). The app
// had no reusable form components before this — every existing screen either has
// no real form (FoundationScreen just opened a mailto: link) or hand-rolls its own
// inputs inline. These match the website's Form.jsx in spirit: same brand tokens,
// same "one clear primitive per input type" approach, just React Native instead of
// DOM.

export function FieldLabel({ children, hint, required }) {
  const { colors } = useTheme()
  const s = __gs_s(colors)
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={s.label}>
        {children}
        {required && <Text style={{ color: colors.destructive }}> *</Text>}
      </Text>
      {!!hint && <Text style={s.hint}>{hint}</Text>}
    </View>
  )
}

export function FormTextInput({ value, onChangeText, placeholder, maxLength, keyboardType, autoCapitalize }) {
  const { colors } = useTheme()
  const s = __gs_s(colors)
  return (
    <TextInput
      style={s.input}
      value={value || ''}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.light}
      maxLength={maxLength}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
    />
  )
}

export function FormTextArea({ value, onChangeText, placeholder, maxLength, minHeight = 120 }) {
  const { colors } = useTheme()
  const s = __gs_s(colors)
  return (
    <TextInput
      style={[s.input, s.textArea, { minHeight }]}
      value={value || ''}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.light}
      maxLength={maxLength}
      multiline
      textAlignVertical="top"
    />
  )
}

/** Grid of choice pills — e.g. tone, length, experience band. Single-select by
 *  default (value is one option, onChange receives the new value); pass
 *  `multiple` to make it a multi-select (value is an array, onChange
 *  receives the updated array on each toggle) — e.g. competency tags. */
// `accent: true` on an option (e.g. a Premium tier choice) gives it a gold
// border + small badge regardless of selection state — a deliberate visual
// nudge, not a different interaction. Every other ChoiceGrid usage across
// the app (tone, length, opportunity type, etc.) is unaffected since none of
// those options set `accent`.
export function ChoiceGrid({ options, value, onChange, multiple = false }) {
  const { colors } = useTheme()
  const s = __gs_s(colors)
  return (
    <View style={s.choiceGrid}>
      {options.map(opt => {
        const optValue = typeof opt === 'string' ? opt : opt.value
        const optLabel = typeof opt === 'string' ? opt : opt.label
        const optAccent = typeof opt === 'object' && !!opt.accent
        const active = multiple ? (value || []).includes(optValue) : value === optValue
        function handlePress() {
          if (multiple) {
            const current = value || []
            onChange(active ? current.filter(v => v !== optValue) : [...current, optValue])
          } else {
            onChange(optValue)
          }
        }
        return (
          <TouchableOpacity
            key={optValue}
            activeOpacity={0.8}
            onPress={handlePress}
            style={[s.choicePill, optAccent && s.choicePillAccent, active && s.choicePillActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            {optAccent && (
              <View style={s.choicePillBadge}>
                <Text style={s.choicePillBadgeText}>PRIORITY</Text>
              </View>
            )}
            <Text style={[s.choicePillText, active && s.choicePillTextActive]}>{optLabel}</Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

/** Free-text tag input — type a value, hit the + button (or return) to add it as a
 *  chip, tap a chip's × to remove. Used for skills (technical/soft/languages/tools). */
export function TagInput({ values = [], onChange, placeholder }) {
  const { colors } = useTheme()
  const s = __gs_s(colors)
  const [draft, setDraft] = useState('')
  function commit() {
    const t = draft.trim()
    if (t && !values.includes(t)) onChange([...values, t])
    setDraft('')
  }
  return (
    <View>
      <View style={s.tagRow}>
        <TextInput
          style={[s.input, { flex: 1 }]}
          value={draft}
          onChangeText={setDraft}
          placeholder={placeholder}
          placeholderTextColor={colors.light}
          onSubmitEditing={commit}
          returnKeyType="done"
        />
        <TouchableOpacity
          style={s.tagAddBtn}
          activeOpacity={0.8}
          onPress={commit}
          accessibilityRole="button"
          accessibilityLabel="Add"
        >
          <Plus size={18} color={colors.accentFg} />
        </TouchableOpacity>
      </View>
      {values.length > 0 && (
        <View style={s.chipWrap}>
          {values.map(v => (
            <View key={v} style={s.chip}>
              <Text style={s.chipText}>{v}</Text>
              <TouchableOpacity
                onPress={() => onChange(values.filter(x => x !== v))}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${v}`}
              >
                <X size={13} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}

/** Yes/no toggle rendered as two pills — used for has_no_experience etc. */
export function YesNoToggle({ value, onChange, yesLabel = 'Yes', noLabel = 'No' }) {
  const { colors } = useTheme()
  const s = __gs_s(colors)
  return (
    <View style={s.choiceGrid}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onChange(true)}
        style={[s.choicePill, value === true && s.choicePillActive]}
        accessibilityRole="button"
        accessibilityState={{ selected: value === true }}
      >
        <Text style={[s.choicePillText, value === true && s.choicePillTextActive]}>{yesLabel}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onChange(false)}
        style={[s.choicePill, value === false && s.choicePillActive]}
        accessibilityRole="button"
        accessibilityState={{ selected: value === false }}
      >
        <Text style={[s.choicePillText, value === false && s.choicePillTextActive]}>{noLabel}</Text>
      </TouchableOpacity>
    </View>
  )
}

function __gs_s(colors) {
  return StyleSheet.create({
  label: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  hint: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 2 },
  input: {
    height: 48, borderRadius: radius.button, borderWidth: 1.5, borderColor: colors.border,
    paddingHorizontal: 14, fontFamily: fonts.sans, fontSize: 16, color: colors.textPrimary,
    backgroundColor: colors.surface,
  },
  textArea: { paddingVertical: 12, lineHeight: 21 },

  choiceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choicePill: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.pill,
    borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface,
  },
  choicePillActive: { backgroundColor: colors.accentBg, borderColor: colors.accentBg },
  choicePillAccent: { borderColor: colors.accentBg, borderWidth: 1.5 },
  choicePillText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },
  choicePillTextActive: { color: colors.accentFg },
  choicePillBadge: {
    position: 'absolute', top: -8, left: 12,
    backgroundColor: colors.accentBg, borderRadius: radius.pill,
    paddingHorizontal: 7, paddingVertical: 2,
  },
  choicePillBadgeText: {
    fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.accentFg, letterSpacing: 0.4,
  },

  tagRow: { flexDirection: 'row', gap: 8 },
  tagAddBtn: { width: 48, height: 48, borderRadius: radius.button, backgroundColor: colors.accentBg, alignItems: 'center', justifyContent: 'center' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.background, borderRadius: radius.pill,
    paddingHorizontal: 12, paddingVertical: 7,
  },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary },
  })
}
