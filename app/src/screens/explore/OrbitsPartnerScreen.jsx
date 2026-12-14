import { Platform } from 'react-native'
import PartnerPage from '../../components/explore/PartnerPage'
import { ORBITS } from '../../constants/partnerBrands'

// Orbits partner page: the jobs app for students. Every line follows Orbits' own About page and
// App Store page. No claims or numbers are made on their behalf.
export default function OrbitsPartnerScreen({ navigation }) {
  const store = Platform.OS === 'ios' ? ORBITS.iosUrl : Platform.OS === 'android' ? ORBITS.androidUrl : ORBITS.siteUrl
  return (
    <PartnerPage
      navigation={navigation}
      brand={{ bg: ORBITS.indigo, fg: ORBITS.paper, accent: ORBITS.lilac, button: ORBITS.sky, buttonText: ORBITS.indigo, heading: ORBITS.fonts.heading, body: ORBITS.fonts.body, bodySemi: ORBITS.fonts.bodySemi }}
      logo={require('../../../assets/partners/orbits/logo.png')}
      logoBg={ORBITS.paper}
      tag="Jobs partner"
      eyebrow="Our partner"
      title="Orbits"
      tagline="Find your orbit."
      what="The jobs marketplace built for students and the businesses that hire them. It starts with getting rid of the CV. You build a living profile instead, and it does the talking for you."
      facts={[
        { label: 'For students', text: 'Your profile is your CV. Show your skills, course and year, certs, work experience and volunteering, and keep it up to date in one place.' },
        { label: 'Apply in the app', text: 'Answer the questions an employer actually cares about, then share updates so you stay visible after you are hired.' },
        { label: 'For businesses', text: 'Post a job, ask your own questions on every application and find local student talent fast.' },
        { label: 'Where', text: 'Built for third level students in Ireland, and launching across the country.' },
      ]}
      primary={{ label: 'Get the Orbits app', url: store }}
      secondary={{ label: 'About Orbits', url: ORBITS.aboutUrl }}
      note="Links open in the app store or your browser. UBP takes no applications."
    />
  )
}
