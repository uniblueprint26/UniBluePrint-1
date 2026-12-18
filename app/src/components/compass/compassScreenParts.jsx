import { Linking, Text, TouchableOpacity, View } from 'react-native'
import { ChevronRight, ExternalLink } from 'lucide-react-native'
import { useTheme } from '../../context/ThemeContext'
import { compassScreenS } from './compassScreenStyles'

export function ToolCard({ tool }) {
  const { colors } = useTheme()
  const s = compassScreenS(colors)
  function open() { Linking.openURL(tool.url) }

  return (
    <View style={s.toolCard}>
      {/* Top row: icon + label */}
      <View style={s.toolTopRow}>
        <View style={[s.toolIconBox, { backgroundColor: tool.color }]}>
          <tool.Icon size={20} color={colors.navy} strokeWidth={1.8} />
        </View>
        <Text style={s.toolLabel}>{tool.label}</Text>
      </View>

      {/* Headline */}
      <Text style={s.toolHeadline}>{tool.headline}</Text>

      {/* Supporting line */}
      <Text style={s.toolSub}>{tool.sub}</Text>

      {/* CTA */}
      <TouchableOpacity accessibilityRole="button" style={s.toolCta} onPress={open} activeOpacity={0.8}>
        <ExternalLink size={13} color={colors.accentFg} strokeWidth={2} />
        <Text style={s.toolCtaText}>Open on CourseCompass</Text>
        <ChevronRight size={13} color={colors.accentFg} />
      </TouchableOpacity>
    </View>
  )
}

// ─── Free tool row ──────────────────────────────────────────────────────────

export function FreeToolRow({ tool }) {
  const { colors } = useTheme()
  const s = compassScreenS(colors)
  function open() { Linking.openURL(tool.url) }

  return (
    <TouchableOpacity accessibilityRole="button" style={s.freeRow} onPress={open} activeOpacity={0.75}>
      <View style={s.freeIconBox}>
        <tool.Icon size={18} color={colors.textPrimary} strokeWidth={1.8} />
      </View>
      <View style={{ flex: 1 }}>
        <View style={s.freeTopLine}>
          <Text style={s.freeLabel}>{tool.label}</Text>
          <View style={s.freePill}>
            <Text style={s.freePillText}>FREE</Text>
          </View>
        </View>
        <Text style={s.freeSub}>{tool.sub}</Text>
      </View>
      <ChevronRight size={16} color={colors.light} style={{ flexShrink: 0 }} />
    </TouchableOpacity>
  )
}

// ─── Screen ───────────────────────────────────────────────────────────────────
