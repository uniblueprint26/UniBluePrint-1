import { ScrollView, View, StyleSheet } from 'react-native'
import { useTheme } from '../../context/ThemeContext'
import { backdropTone } from '../../lib/weekly/cover'
import { weeklyPalette } from '../../lib/weekly/palette'
import { sectionColour } from '../../lib/weekly/sections'
import CollageLayer, { BackdropVeil } from './CollageLayer'
import Block from './blocks/BlockRenderer'

// A page made of blocks: a vertical list drawn from data. The page has a tone (paper, navy or the
// issue colour) and an optional faded collage behind the text, as on the second page of the
// founder's carousel. Colours come from lib/weekly/palette.js so light and dark both read well.

const PAD = 22
const GAP = 18

export default function BlocksPage({ page, sec, issue, accent, navigation, onShare }) {
  const { isDark } = useTheme()
  const bd = page.backdrop
  const over = bd ? backdropTone(bd.tone, isDark) : undefined
  const P = weeklyPalette(isDark, { tone: page.tone, accent, over })
  // Pages inside a section take the section colour for their kicker and raised initial.
  if (sec && P.kick) P.kick = sectionColour(sec.no, isDark)
  const bleed = page.layout === 'bleed' && page.blocks[0] && page.blocks[0].type === 'photo'
  const lead = page.blocks.find(x => x.type === 'paragraph' && typeof x.text === 'string')
  const ctx = {
    P, dropCapId: lead ? lead.id : null, navigation, isDark, accent, pad: PAD,
    issueId: issue && issue.id && issue.id !== 'fixture' ? issue.id : null,
    pageId: page.id,
    share: onShare,
  }
  return (
    <View style={[s.root, { backgroundColor: bd ? '#08121F' : P.bg }]}>
      {bd ? (
        <>
          <CollageLayer layout={bd.layout} photos={bd.photos} accent={accent} />
          <BackdropVeil fade={bd.fade} tone={over} tint={bd.tint} accent={accent} />
        </>
      ) : null}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          s.scroll,
          { paddingHorizontal: PAD, paddingTop: bleed ? 0 : 28, gap: GAP },
          page.layout === 'centred' && { justifyContent: 'center' },
        ]}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        {page.blocks.map((b, i) => (
          <Block key={b.id} block={b} ctx={i === 0 && bleed ? { ...ctx, bleedFirst: true } : ctx} />
        ))}
      </ScrollView>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: 32 },
})
