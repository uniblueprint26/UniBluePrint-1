import { Component } from 'react'
import { View } from 'react-native'
import { Headline, Kicker, Subhead, Paragraph, PullQuote, Callout, Byline } from './textBlocks'
import { PhotoBlock, PhotoPair, PhotoStrip, Gallery } from './mediaBlocks'
import { BigStat, StatRow, Checklist, Steps, Timeline, EventList } from './listBlocks'
import { OfferCard, Sponsor, CoachCard, PartnerCard, ButtonBlock, LinkRow } from './actionBlocks'
import { Countdown, Poll, Divider, Spacer, FromUbp, ShareButton } from './extraBlocks'

// Maps a block type to the component that draws it. A type with no entry here (a block added to
// BLOCK_SPECS but not yet drawn in this build) is skipped quietly. Each block sits in its own
// boundary, so one block that fails to draw leaves a gap and the rest of the page is unaffected.

const DRAW = {
  headline: Headline, kicker: Kicker, subhead: Subhead, paragraph: Paragraph, pullQuote: PullQuote,
  callout: Callout, byline: Byline,
  photo: PhotoBlock, photoPair: PhotoPair, photoStrip: PhotoStrip, gallery: Gallery,
  bigStat: BigStat, statRow: StatRow, checklist: Checklist, steps: Steps, timeline: Timeline, eventList: EventList,
  offerCard: OfferCard, sponsor: Sponsor, coachCard: CoachCard, partnerCard: PartnerCard, button: ButtonBlock, linkRow: LinkRow,
  countdown: Countdown, poll: Poll, divider: Divider, spacer: Spacer, fromUbp: FromUbp, share: ShareButton,
}

class BlockBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false } }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) {
    if (typeof __DEV__ !== 'undefined' && __DEV__) console.warn('Weekly Blueprint block failed to draw', error)
  }
  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}

export default function Block({ block, ctx }) {
  const Draw = block && DRAW[block.type]
  if (!Draw) return null
  return (
    <BlockBoundary>
      <View><Draw block={block} ctx={ctx} /></View>
    </BlockBoundary>
  )
}
