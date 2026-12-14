import PartnerPage from '../../components/explore/PartnerPage'
import { ORBITS } from '../../constants/partnerBrands'

// Orbits partner page: the student jobs app. Words follow Orbits' own About page.
export default function OrbitsPartnerScreen({ navigation }) {
  return (
    <PartnerPage
      navigation={navigation}
      brand={{ bg: ORBITS.indigo, fg: ORBITS.paper, accent: ORBITS.lilac, button: '#FFFFFF', buttonText: ORBITS.indigo, heading: ORBITS.fonts.heading, body: ORBITS.fonts.body, bodySemi: ORBITS.fonts.bodySemi }}
      logo={require('../../../assets/partners/orbits/logo.png')}
      logoBg={ORBITS.paper}
      tag="Jobs partner"
      eyebrow="Our partner"
      title="Orbits"
      tagline="Find your orbit."
      what="A jobs app made for students. It helps you land local jobs and work placements near you, and shows more about you than a CV can."
      facts={[
        { label: 'Who it is for', text: 'Students looking for part time work and placements.' },
        { label: 'Get the app', text: 'Orbits is on the App Store and Google Play.' },
      ]}
      primary={{ label: 'Visit Orbits', url: ORBITS.siteUrl }}
      secondary={{ label: 'About Orbits', url: ORBITS.aboutUrl }}
      note="Links open orbitsjobs.com in your browser. UBP takes no applications."
    />
  )
}
