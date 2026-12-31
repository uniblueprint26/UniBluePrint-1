import { tap } from '../lib/haptics'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createDrawerNavigator } from '@react-navigation/drawer'
import { Home, Tag, Plus, MessageSquare, User } from 'lucide-react-native'
import { Alert, Platform, View, Pressable, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useState, useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import UnverifiedEmailBanner from '../components/ui/UnverifiedEmailBanner'
import LoadingScreen from '../components/ui/LoadingScreen'
import TabIcon from '../components/ui/TabIcon'
import SidebarDrawer from './SidebarDrawer'

import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { usePushRegistration } from '../hooks/usePushRegistration'
import { useNotificationDeepLinking } from '../hooks/useNotificationDeepLinking'
import { useSafeGoBack } from '../hooks/useSafeGoBack'
import { foundationGated } from './foundationGate'
import { useFoundationEnabled } from '../hooks/useAppFlags'
import { colors, fonts } from '../constants/theme'
import BlueprintTourScreen, { TOUR_SEEN_KEY_PREFIX } from '../screens/BlueprintTourScreen'
import OnboardingScreen from '../screens/OnboardingScreen'
import TabCoachMark from '../components/onboarding/TabCoachMark'
import { navigationRef } from './navigationRef'

// Main screens
import HomeScreen          from '../screens/HomeScreen'
import FoundationScreen    from '../screens/FoundationScreen'
import ElevationScreen, { COACHES, coachSlug } from '../screens/ElevationScreen'
import { useRoster } from '../lib/rosterStore'
import { supabase } from '../lib/supabase'
import CampusConnectScreen from '../screens/CampusConnectScreen'
import BoardDetailScreen   from '../screens/BoardDetailScreen'
import CampusPulseArchiveScreen from '../screens/CampusPulseArchiveScreen'
import CourseConnectScreen from '../screens/CourseConnectScreen'
import ModuleQAScreen      from '../screens/ModuleQAScreen'
import ResourceFinderScreen from '../screens/ResourceFinderScreen'
import StudyResourcesScreen from '../screens/StudyResourcesScreen'
import CampusBoardsScreen from '../screens/CampusBoardsScreen'
import BusySpotsScreen from '../screens/BusySpotsScreen'
import StudyRoomsScreen from '../screens/StudyRoomsScreen'
import CommuteBuddyScreen from '../screens/CommuteBuddyScreen'
import CampusToolkitScreen from '../screens/CampusToolkitScreen'
import CampusRankedScreen from '../screens/CampusRankedScreen'
import LifestyleScreen     from '../screens/LifestyleScreen'
import LifestylePartnersScreen from '../screens/LifestylePartnersScreen'
import PartnersHubScreen from '../screens/PartnersHubScreen'
import LifestyleFeaturedDealsScreen from '../screens/LifestyleFeaturedDealsScreen'
import PartnerProfileScreen from '../screens/PartnerProfileScreen'
import LifestyleWellbeingScreen from '../screens/LifestyleWellbeingScreen'
import LifestyleBudgetingPreviewScreen from '../screens/LifestyleBudgetingPreviewScreen'
import AdBoardScreen       from '../screens/AdBoardScreen'
import AdBoardBasketScreen from '../screens/AdBoardBasketScreen'
import WeeklyBlueprintScreen from '../screens/WeeklyBlueprintScreen'
import WeeklyArchiveScreen from '../screens/WeeklyArchiveScreen'
import AwardsVotingScreen from '../screens/AwardsVotingScreen'
import BlogScreen          from '../screens/BlogScreen'
import MarketplaceScreen   from '../screens/MarketplaceScreen'
import ArticleScreen       from '../screens/ArticleScreen'
import BudgetingScreen     from '../screens/BudgetingScreen'
import SplitBillScreen     from '../screens/explore/SplitBillScreen'
import MessagesScreen      from '../screens/MessagesScreen'
import DirectoryScreen     from '../screens/DirectoryScreen'
import StudentProfileScreen from '../screens/StudentProfileScreen'
import ProfileScreen       from '../screens/ProfileScreen'

// Home sub-screens
import NotificationsScreen  from '../screens/NotificationsScreen'
import CalendarScreen       from '../screens/CalendarScreen'
import CoachProfileScreen   from '../screens/CoachProfileScreen'
import CoachBookingScreen   from '../screens/CoachBookingScreen'
import ChatRoomScreen       from '../screens/ChatRoomScreen'
import MyOutputsScreen      from '../screens/MyOutputsScreen'
import OutputDetailScreen   from '../screens/OutputDetailScreen'
import CareerReadinessScreen from '../screens/CareerReadinessScreen'
import ComposerScreen       from '../screens/ComposerScreen'
import CommentThreadScreen  from '../screens/CommentThreadScreen'
import SavedPostsScreen     from '../screens/SavedPostsScreen'
import LiveCaptureScreen    from '../screens/LiveCaptureScreen'
import LiveComposeScreen    from '../screens/LiveComposeScreen'
import LiveViewerScreen     from '../screens/LiveViewerScreen'
import LiveArchiveScreen    from '../screens/LiveArchiveScreen'

// Foundation Blueprint generator intake — all 8 services on the same
// QuestionFlow + *_documents-shaped table + submit_document_for_review +
// generate-* Edge Function skeleton CV Optimisation established.
import CvBuilderScreen                from '../screens/foundation/CvBuilderScreen'
import LinkedinBuilderScreen          from '../screens/foundation/LinkedinBuilderScreen'
import CoverLetterBuilderScreen       from '../screens/foundation/CoverLetterBuilderScreen'
import ApplicationFormBuilderScreen   from '../screens/foundation/ApplicationFormBuilderScreen'
import InterviewPrepBuilderScreen     from '../screens/foundation/InterviewPrepBuilderScreen'
import PersonalStatementBuilderScreen from '../screens/foundation/PersonalStatementBuilderScreen'
import PortfolioPlanBuilderScreen     from '../screens/foundation/PortfolioPlanBuilderScreen'
import JobSearchSupportBuilderScreen  from '../screens/foundation/JobSearchSupportBuilderScreen'
import EvidenceBankScreen             from '../screens/foundation/EvidenceBankScreen'
import ApplicationTrackerScreen       from '../screens/foundation/ApplicationTrackerScreen'
import GenerationSubmittedScreen      from '../screens/foundation/GenerationSubmittedScreen'
import FoundationSavedScreen          from '../screens/foundation/FoundationSavedScreen'
import ExampleLibraryScreen           from '../screens/foundation/ExampleLibraryScreen'
import IndustryGuideScreen            from '../screens/foundation/IndustryGuideScreen'
import CompassScreen        from '../screens/CompassScreen'
import MyBlueprintScreen    from '../screens/MyBlueprintScreen'
import ExploreScreen        from '../screens/ExploreScreen'
import ExploreListScreen    from '../screens/ExploreListScreen'
import ExploreBundleScreen from '../screens/explore/ExploreBundleScreen'
import GradeCalculatorScreen from '../screens/explore/GradeCalculatorScreen'
import ExamClashScreen from '../screens/explore/ExamClashScreen'
import GoalCountdownScreen from '../screens/explore/GoalCountdownScreen'
import TimeCapsuleScreen from '../screens/explore/TimeCapsuleScreen'
import TransportScreen from '../screens/explore/TransportScreen'
import InternshipsScreen from '../screens/explore/InternshipsScreen'
import ScholarshipsScreen from '../screens/explore/ScholarshipsScreen'
import KoboPartnerScreen from '../screens/explore/KoboPartnerScreen'
import ScoutPartnerScreen from '../screens/explore/ScoutPartnerScreen'
import OrbitsPartnerScreen from '../screens/explore/OrbitsPartnerScreen'
import RoomyPartnerScreen from '../screens/explore/RoomyPartnerScreen'

// Priority — UniBlueprint's events arm. Events come from the database; tickets
// are bought on the website, never in the app.
import PrioritiesScreen        from '../screens/PrioritiesScreen'
import PriorityEventScreen     from '../screens/PriorityEventScreen'
import PriorityTicketsScreen   from '../screens/PriorityTicketsScreen'

// Dual Portal — The Blueprint Studio (Handlers) / The Elevation Studio (Coaches)
import StudioQueueScreen    from '../screens/studio/StudioQueueScreen'
import TicketDetailScreen   from '../screens/studio/TicketDetailScreen'
import PromptLibraryScreen  from '../screens/studio/PromptLibraryScreen'
import AvailabilityScreen   from '../screens/studio/AvailabilityScreen'
import SpecialismScreen     from '../screens/studio/SpecialismScreen'
import CoachStudioScreen    from '../screens/studio/CoachStudioScreen'
import CoachEditProfileScreen from '../screens/studio/CoachEditProfileScreen'
import CoachToolsScreen     from '../screens/studio/CoachToolsScreen'
import CoachPackagesScreen  from '../screens/studio/CoachPackagesScreen'
import CoachExercisesScreen from '../screens/studio/CoachExercisesScreen'
import CoachClientsScreen   from '../screens/studio/CoachClientsScreen'
import CoachClientScreen    from '../screens/studio/CoachClientScreen'
import ProgrammeBuilderScreen from '../screens/studio/ProgrammeBuilderScreen'
import CoachCheckinsScreen  from '../screens/studio/CoachCheckinsScreen'
import CoachScheduleScreen  from '../screens/studio/CoachScheduleScreen'
import CoachBookingsInboxScreen from '../screens/studio/CoachBookingsInboxScreen'
import MyCoachingScreen     from '../screens/MyCoachingScreen'

// Dual Portal — Founder / Operations / Partner (business)
import FounderPortalScreen      from '../screens/portals/FounderPortalScreen'
import OperationsPortalScreen   from '../screens/portals/OperationsPortalScreen'
import PartnerPortalScreen      from '../screens/portals/PartnerPortalScreen'
import HubHomeScreen from '../screens/hub/HubHomeScreen'
import HubProjectsScreen from '../screens/hub/HubProjectsScreen'
import HubSprintScreen from '../screens/hub/HubSprintScreen'
import HubLearnScreen from '../screens/hub/HubLearnScreen'
import HubLibraryScreen from '../screens/hub/HubLibraryScreen'
import HubSkillsScreen from '../screens/hub/HubSkillsScreen'
import HubEvidenceScreen from '../screens/hub/HubEvidenceScreen'
import HubBuddyScreen from '../screens/hub/HubBuddyScreen'
import HubToolkitScreen from '../screens/hub/HubToolkitScreen'
import HubFridayScreen from '../screens/hub/HubFridayScreen'
import HubLockersScreen from '../screens/hub/HubLockersScreen'
import HubTeamScreen from '../screens/hub/HubTeamScreen'
import PartnerCodesScreen       from '../screens/portals/PartnerCodesScreen'
import PartnerScanScreen        from '../screens/portals/PartnerScanScreen'
import PriorityScanScreen       from '../screens/portals/PriorityScanScreen'
import FinancePortalScreen      from '../screens/portals/FinancePortalScreen'
import OutreachHubScreen        from '../screens/hubs/OutreachHubScreen'
import MarketingHubScreen       from '../screens/hubs/MarketingHubScreen'
import TechHubScreen            from '../screens/hubs/TechHubScreen'
import LegalHubScreen           from '../screens/hubs/LegalHubScreen'
import CoDirectorHubScreen      from '../screens/hubs/CoDirectorHubScreen'
import FounderHubScreen         from '../screens/hubs/FounderHubScreen'
import PortalScreen            from '../screens/portal/PortalScreen'
import FinanceHubScreen         from '../screens/hubs/FinanceHubScreen'
import OperationsHubScreen      from '../screens/hubs/OperationsHubScreen'
import WeeklyIssueEditorScreen  from '../screens/portals/WeeklyIssueEditorScreen'
import WeeklyCoverScreen        from '../screens/portals/WeeklyCoverScreen'

// Profile sub-screens
import AboutScreen       from '../screens/AboutScreen'
import PricingScreen     from '../screens/PricingScreen'
import FAQsScreen        from '../screens/FAQsScreen'
import HelpScreen        from '../screens/HelpScreen'
import PrivacyDataScreen from '../screens/PrivacyDataScreen'
import ParentInfoScreen from '../screens/ParentInfoScreen'
import GlobalSearchScreen from '../screens/GlobalSearchScreen'
import SettingsScreen from '../screens/SettingsScreen'
import BlockedMembersScreen from '../screens/BlockedMembersScreen'

// Auth screens
import WelcomeScreen        from '../screens/auth/WelcomeScreen'
import SignInScreen         from '../screens/auth/SignInScreen'
import SignUpScreen         from '../screens/auth/SignUpScreen'
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen'
import VerifyEmailScreen    from '../screens/auth/VerifyEmailScreen'

// Foundation is closed on iOS and Android until app_flags.foundation_enabled
// is on. Each Foundation screen is wrapped once, here, so a deep link or a
// notification tap sends the person Home instead of opening it.
const Gated = {
  FoundationScreen: foundationGated(FoundationScreen),
  MyOutputsScreen: foundationGated(MyOutputsScreen),
  OutputDetailScreen: foundationGated(OutputDetailScreen),
  CareerReadinessScreen: foundationGated(CareerReadinessScreen),
  CvBuilderScreen: foundationGated(CvBuilderScreen),
  LinkedinBuilderScreen: foundationGated(LinkedinBuilderScreen),
  CoverLetterBuilderScreen: foundationGated(CoverLetterBuilderScreen),
  ApplicationFormBuilderScreen: foundationGated(ApplicationFormBuilderScreen),
  InterviewPrepBuilderScreen: foundationGated(InterviewPrepBuilderScreen),
  PersonalStatementBuilderScreen: foundationGated(PersonalStatementBuilderScreen),
  PortfolioPlanBuilderScreen: foundationGated(PortfolioPlanBuilderScreen),
  JobSearchSupportBuilderScreen: foundationGated(JobSearchSupportBuilderScreen),
  EvidenceBankScreen: foundationGated(EvidenceBankScreen),
  ApplicationTrackerScreen: foundationGated(ApplicationTrackerScreen),
  GenerationSubmittedScreen: foundationGated(GenerationSubmittedScreen),
  FoundationSavedScreen: foundationGated(FoundationSavedScreen),
  ExampleLibraryScreen: foundationGated(ExampleLibraryScreen),
  IndustryGuideScreen: foundationGated(IndustryGuideScreen),
}

const Tab    = createBottomTabNavigator()
const Stack  = createNativeStackNavigator()
const Drawer = createDrawerNavigator()

// freezeOnBlur: native-stack keeps every pushed screen mounted for the rest
// of the session by default (that's what makes instant back-navigation
// possible) — but with no freeze, every screen a person has ever opened
// keeps re-rendering, polling, and holding its realtime Supabase
// subscription open in the background for as long as the app runs. Across
// a session that visits several screens (chat rooms, dashboards, profiles),
// that's a pile of simultaneously-live timers/subscriptions that only grows,
// which is consistent with reports of the app degrading/crashing the longer
// someone navigates around. freezeOnBlur suspends a screen's React tree
// (via react-native-screens) once it's no longer focused, while still
// keeping it mounted for instant back-navigation.
const noHeader   = { headerShown: false, animation: 'slide_from_right', freezeOnBlur: true }
const backHeader = {
  animation: 'slide_from_right',
  freezeOnBlur: true,
  headerStyle: { backgroundColor: colors.chromeBg },
  headerTintColor: colors.chromeFg,
  headerTitleStyle: { fontFamily: fonts.sansSemiBold },
}

// Home tab — includes feature screens pushed from sidebar / Quick Access
function HomeStack() {
  return (
    <Stack.Navigator screenOptions={noHeader}>
      <Stack.Screen name="HomeMain"      component={HomeScreen}         />
      <Stack.Screen name="Foundation"    component={Gated.FoundationScreen}    />
      <Stack.Screen name="Elevation"     component={ElevationScreen}     />
      <Stack.Screen name="CampusConnect" component={CampusConnectScreen} />
      <Stack.Screen name="BoardDetail"   component={BoardDetailScreen}   />
      <Stack.Screen name="CampusPulseArchive" component={CampusPulseArchiveScreen} />
      <Stack.Screen name="CourseConnect" component={CourseConnectScreen} />
      <Stack.Screen name="ModuleQA"      component={ModuleQAScreen}      />
      <Stack.Screen name="ResourceFinder" component={ResourceFinderScreen} />
      <Stack.Screen name="StudyResources" component={StudyResourcesScreen} />
      <Stack.Screen name="CampusBoards" component={CampusBoardsScreen} />
      <Stack.Screen name="BusySpots" component={BusySpotsScreen} />
      <Stack.Screen name="StudyRooms" component={StudyRoomsScreen} />
      <Stack.Screen name="CommuteBuddy" component={CommuteBuddyScreen} />
      <Stack.Screen name="CampusToolkit" component={CampusToolkitScreen} />
      <Stack.Screen name="CampusRanked" component={CampusRankedScreen} />
      <Stack.Screen name="RoomyPartner" component={RoomyPartnerScreen} />
      <Stack.Screen name="Lifestyle"     component={LifestyleScreen}     />
      <Stack.Screen name="LifestylePartners" component={LifestylePartnersScreen} />
      <Stack.Screen name="PartnersHub" component={PartnersHubScreen} />
      <Stack.Screen name="LifestyleFeaturedDeals" component={LifestyleFeaturedDealsScreen} />
      <Stack.Screen name="PartnerProfile" component={PartnerProfileScreen} />
      {/* The UBP card in the Lifestyle wallet opens Pricing, Course Compass links to For parents,
          and Home suggestions open a member profile. Each lives in another tab's stack, and an
          unmounted tab cannot receive the action, so they are registered here too. */}
      <Stack.Screen name="Pricing" component={PricingScreen} />
      <Stack.Screen name="ParentInfo" component={ParentInfoScreen} />
      <Stack.Screen name="StudentProfile" component={StudentProfileScreen} />
      <Stack.Screen name="LifestyleWellbeing" component={LifestyleWellbeingScreen} />
      <Stack.Screen name="LifestyleBudgetingPreview" component={LifestyleBudgetingPreviewScreen} />
      <Stack.Screen name="Budgeting"     component={BudgetingScreen}    />
      <Stack.Screen name="SplitBill"     component={SplitBillScreen}    />
      <Stack.Screen name="Notifications" component={NotificationsScreen}/>
      <Stack.Screen name="Calendar"      component={CalendarScreen}      />
      <Stack.Screen name="MyBlueprint"   component={MyBlueprintScreen}  />
      <Stack.Screen name="Search"        component={GlobalSearchScreen} />
      <Stack.Screen name="Explore"       component={ExploreScreen}      />
      <Stack.Screen name="ExploreList"   component={ExploreListScreen}  />
      <Stack.Screen name="ExploreBundle" component={ExploreBundleScreen} />
      <Stack.Screen name="GradeCalculator" component={GradeCalculatorScreen} />
      <Stack.Screen name="ExamClash" component={ExamClashScreen} />
      <Stack.Screen name="GoalCountdown" component={GoalCountdownScreen} />
      <Stack.Screen name="TimeCapsule" component={TimeCapsuleScreen} />
      <Stack.Screen name="Transport" component={TransportScreen} />
      <Stack.Screen name="Internships" component={InternshipsScreen} />
      <Stack.Screen name="Scholarships" component={ScholarshipsScreen} />
      <Stack.Screen name="KoboPartner" component={KoboPartnerScreen} />
      <Stack.Screen name="ScoutPartner" component={ScoutPartnerScreen} />
      <Stack.Screen name="OrbitsPartner" component={OrbitsPartnerScreen} />
      <Stack.Screen name="CoachProfile"  component={CoachProfileScreen} />
      <Stack.Screen name="CoachBooking"  component={CoachBookingScreen} />
      <Stack.Screen name="ChatRoom"      component={ChatRoomScreen}     />
      <Stack.Screen name="Composer"      component={ComposerScreen}     options={{ presentation: 'modal' }} />
      <Stack.Screen name="CommentThread" component={CommentThreadScreen} />
      <Stack.Screen name="LiveCapture"   component={LiveCaptureScreen}   options={{ presentation: 'fullScreenModal' }} />
      <Stack.Screen name="LiveCompose"   component={LiveComposeScreen}   />
      <Stack.Screen name="LiveViewer"    component={LiveViewerScreen}    options={{ presentation: 'modal' }} />
      <Stack.Screen name="LiveArchive"   component={LiveArchiveScreen}   />
      <Stack.Screen name="SavedPosts"    component={SavedPostsScreen}    />
      <Stack.Screen name="Compass"       component={CompassScreen}      />
      <Stack.Screen name="MyOutputs"     component={Gated.MyOutputsScreen}    />
      <Stack.Screen name="OutputDetail" component={Gated.OutputDetailScreen} />
      <Stack.Screen name="CareerReadiness" component={Gated.CareerReadinessScreen} />
      <Stack.Screen name="Priorities"        component={PrioritiesScreen}       />
      <Stack.Screen name="PriorityEvent"     component={PriorityEventScreen}    />
      <Stack.Screen name="PriorityTickets"   component={PriorityTicketsScreen}  />
      <Stack.Screen name="CvBuilder"                component={Gated.CvBuilderScreen}                options={{ presentation: 'modal' }} />
      <Stack.Screen name="LinkedinBuilder"          component={Gated.LinkedinBuilderScreen}          options={{ presentation: 'modal' }} />
      <Stack.Screen name="CoverLetterBuilder"       component={Gated.CoverLetterBuilderScreen}       options={{ presentation: 'modal' }} />
      <Stack.Screen name="ApplicationFormBuilder"   component={Gated.ApplicationFormBuilderScreen}   options={{ presentation: 'modal' }} />
      <Stack.Screen name="InterviewPrepBuilder"     component={Gated.InterviewPrepBuilderScreen}     options={{ presentation: 'modal' }} />
      <Stack.Screen name="PersonalStatementBuilder" component={Gated.PersonalStatementBuilderScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="PortfolioPlanBuilder"     component={Gated.PortfolioPlanBuilderScreen}     options={{ presentation: 'modal' }} />
      <Stack.Screen name="JobSearchSupportBuilder"  component={Gated.JobSearchSupportBuilderScreen}  options={{ presentation: 'modal' }} />
      <Stack.Screen name="EvidenceBank"              component={Gated.EvidenceBankScreen}             options={{ presentation: 'modal' }} />
      <Stack.Screen name="ApplicationTracker"        component={Gated.ApplicationTrackerScreen}       options={{ presentation: 'modal' }} />
      <Stack.Screen name="GenerationSubmitted"      component={Gated.GenerationSubmittedScreen}      options={{ presentation: 'modal', gestureEnabled: false }} />
      <Stack.Screen name="FoundationSaved"          component={Gated.FoundationSavedScreen}          options={{ presentation: 'modal', gestureEnabled: false }} />
      <Stack.Screen name="ExampleLibrary"           component={Gated.ExampleLibraryScreen}           />
      <Stack.Screen name="IndustryGuide"            component={Gated.IndustryGuideScreen}            />

      {/* Dual Portal — The Blueprint Studio (Handlers) / The Elevation Studio (Coaches) */}
      <Stack.Screen name="StudioQueue"      component={StudioQueueScreen}   />
      <Stack.Screen name="TicketDetail"     component={TicketDetailScreen}  />
      <Stack.Screen name="PromptLibrary"    component={PromptLibraryScreen} />
      <Stack.Screen name="Availability"     component={AvailabilityScreen}  />
      <Stack.Screen name="Specialism"       component={SpecialismScreen}    />
      <Stack.Screen name="CoachStudio"      component={CoachStudioScreen}   />
      <Stack.Screen name="CoachTools"       component={CoachToolsScreen}    />
      <Stack.Screen name="CoachPackages"    component={CoachPackagesScreen} />
      <Stack.Screen name="CoachExercises"   component={CoachExercisesScreen} />
      <Stack.Screen name="CoachClients"     component={CoachClientsScreen}  />
      <Stack.Screen name="CoachClient"      component={CoachClientScreen}   />
      <Stack.Screen name="ProgrammeBuilder" component={ProgrammeBuilderScreen} />
      <Stack.Screen name="CoachCheckins"    component={CoachCheckinsScreen} />
      <Stack.Screen name="CoachSchedule"    component={CoachScheduleScreen} />
      <Stack.Screen name="CoachBookingsInbox" component={CoachBookingsInboxScreen} />
      <Stack.Screen name="MyCoaching"       component={MyCoachingScreen}    />

      {/* Dual Portal — Founder / Operations / Partner (business) / Finance */}
      <Stack.Screen name="FounderPortal"    component={FounderPortalScreen}    />
      <Stack.Screen name="OperationsPortal" component={OperationsPortalScreen} />
      <Stack.Screen name="PartnerPortalApp" component={PartnerPortalScreen}    />
      <Stack.Screen name="HubHome" component={HubHomeScreen} />
      <Stack.Screen name="HubProjects" component={HubProjectsScreen} />
      <Stack.Screen name="HubSprint" component={HubSprintScreen} />
      <Stack.Screen name="HubLearn" component={HubLearnScreen} />
      <Stack.Screen name="HubLibrary" component={HubLibraryScreen} />
      <Stack.Screen name="HubSkills" component={HubSkillsScreen} />
      <Stack.Screen name="HubEvidence" component={HubEvidenceScreen} />
      <Stack.Screen name="HubBuddy" component={HubBuddyScreen} />
      <Stack.Screen name="HubToolkit" component={HubToolkitScreen} />
      <Stack.Screen name="HubFriday" component={HubFridayScreen} />
      <Stack.Screen name="HubLockers" component={HubLockersScreen} />
      <Stack.Screen name="HubTeam" component={HubTeamScreen} />
      <Stack.Screen name="PartnerCodes" component={PartnerCodesScreen} />
      <Stack.Screen name="PartnerScan" component={PartnerScanScreen} />
      <Stack.Screen name="PriorityScan" component={PriorityScanScreen} />
      <Stack.Screen name="FinancePortal"    component={FinancePortalScreen}    />
      <Stack.Screen name="OutreachHub"      component={OutreachHubScreen}      />
      <Stack.Screen name="MarketingHub"     component={MarketingHubScreen}     />
      <Stack.Screen name="TechHub"          component={TechHubScreen}          />
      <Stack.Screen name="LegalHub"         component={LegalHubScreen}         />
      <Stack.Screen name="CoDirectorHub"    component={CoDirectorHubScreen}    />
      <Stack.Screen name="FounderHub"       component={FounderHubScreen}       />
      <Stack.Screen name="Portal"           component={PortalScreen}           />
      <Stack.Screen name="FinanceHub"       component={FinanceHubScreen}       />
      <Stack.Screen name="OperationsHub"    component={OperationsHubScreen}    />
      <Stack.Screen name="WeeklyIssueEditor" component={WeeklyIssueEditorScreen} />
      <Stack.Screen name="WeeklyCover"       component={WeeklyCoverScreen}       />
    </Stack.Navigator>
  )
}

function AdBoardStack() {
  return (
    <Stack.Navigator screenOptions={noHeader}>
      <Stack.Screen name="AdBoardMain"  component={AdBoardScreen} />
      <Stack.Screen name="AdBoardBasket" component={AdBoardBasketScreen} />
      <Stack.Screen name="WeeklyBlueprint" component={WeeklyBlueprintScreen} />
      <Stack.Screen name="WeeklyArchive" component={WeeklyArchiveScreen} />
      <Stack.Screen name="AwardsVoting" component={AwardsVotingScreen} />
      <Stack.Screen name="Blog"         component={BlogScreen} />
      <Stack.Screen name="Marketplace"  component={MarketplaceScreen} />
      <Stack.Screen name="BoardDetail"  component={BoardDetailScreen} />
      <Stack.Screen name="Article"      component={ArticleScreen} />
      <Stack.Screen name="RoomyPartner" component={RoomyPartnerScreen} />
      <Stack.Screen name="ChatRoom"     component={ChatRoomScreen} />
    </Stack.Navigator>
  )
}

function MessagesStack() {
  return (
    <Stack.Navigator screenOptions={noHeader}>
      <Stack.Screen name="MessagesMain" component={MessagesScreen} />
      <Stack.Screen name="ChatRoom"     component={ChatRoomScreen} />
    </Stack.Navigator>
  )
}

function DirectoryStack() {
  return (
    <Stack.Navigator screenOptions={noHeader}>
      <Stack.Screen name="DirectoryMain" component={DirectoryScreen} />
      <Stack.Screen name="StudentProfile" component={StudentProfileScreen} />
    </Stack.Navigator>
  )
}

// A real component (not an inline render callback) so the hook below is a
// legal hook call.
function BlueprintTourReplay({ navigation }) {
  const safeGoBack = useSafeGoBack(navigation)
  return <BlueprintTourScreen mode="replay" onFinish={safeGoBack} />
}

// The Profile tab shows the right profile for the account. A coach lands on their
// Elevation profile, a partner on their business profile, everyone else on the
// personal profile. Team roles keep the personal profile.
// A coach's own page is the same page students see, with an Edit profile button.
function OwnCoachProfile(props) {
  const { user } = useAuth()
  useRoster() // redraw when the live coach list arrives
  const [slug, setSlug] = useState(undefined) // undefined = loading, null = not linked
  useEffect(() => {
    if (!user?.id) return
    let alive = true
    supabase.from('coach_profiles').select('coach_slug').eq('user_id', user.id).maybeSingle()
      .then(({ data }) => { if (alive) setSlug(data?.coach_slug || null) })
      .catch(() => { if (alive) setSlug(null) })
    return () => { alive = false }
  }, [user?.id])
  const coach = slug ? COACHES.find(c => coachSlug(c.id) === slug) : null
  if (slug === undefined) return null
  if (!coach) return <CoachStudioScreen {...props} embedded />
  return <CoachProfileScreen {...props} route={{ params: { coach, owner: true } }} />
}

function ProfileTab(props) {
  const { isCoach, isBusiness, isFounder, isOperations, isFinance, isHandler } = useAuth()
  const team = isFounder || isOperations || isFinance || isHandler
  if (isCoach && !team) return <OwnCoachProfile {...props} />
  if (isBusiness && !team) return <PartnerPortalScreen {...props} embedded />
  return <ProfileScreen {...props} />
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={noHeader}>
      <Stack.Screen name="ProfileMain"  component={ProfileTab}        />
      <Stack.Screen name="ProfileAccount" component={ProfileScreen}    />
      <Stack.Screen name="CoachEditProfile" component={CoachEditProfileScreen} />
      <Stack.Screen name="About"        component={AboutScreen}       />
      <Stack.Screen name="Pricing"      component={PricingScreen}     />
      <Stack.Screen name="FAQs"         component={FAQsScreen}        />
      <Stack.Screen name="Help"         component={HelpScreen}        />
      <Stack.Screen name="PrivacyData"  component={PrivacyDataScreen} />
      <Stack.Screen name="ParentInfo"   component={ParentInfoScreen}  />
      <Stack.Screen name="Settings"     component={SettingsScreen}    />
      <Stack.Screen name="BlockedMembers" component={BlockedMembersScreen} />
      <Stack.Screen name="BlueprintTour" component={BlueprintTourReplay} options={{ gestureEnabled: false }} />
    </Stack.Navigator>
  )
}

function MainTabs() {
  // Rendered once here, above the Tab.Navigator, so it persists across every
  // tab and every screen within it — matching the spec: "Banner appears on
  // every screen within the app every session until email is verified."
  // A per-screen banner would need re-adding to every screen individually
  // and would be trivial to accidentally miss on a new one; this can't be.
  //
  // No paddingTop is applied here: every screen already manages its own
  // top safe-area inset independently. The banner reserves the status-bar
  // gap for itself (see UnverifiedEmailBanner) and simply adds its own
  // height above the Tab.Navigator, pushing screens down exactly as any
  // other stacked element would — it does not touch how those screens
  // compute their own insets.
  return (
    <View style={{ flex: 1 }}>
      <UnverifiedEmailBanner />
      <MainTabsInner />
    </View>
  )
}

// Shell v2 (2026-11-13) tab bar rule: every slot (icon + label) is
// structurally identical. The active slot gets a flat filled rounded-rect
// behind icon+label — no elevation, no shadow, no dot, nothing that lifts it
// off the bar. React Navigation's tabBarButton hands back the already-built
// icon+label pair as `children`; this just wraps that pair in the fill when
// `accessibilityState.selected` is true, so the one rule applies identically
// to every tab without touching tabBarIcon/tabBarLabel at all.
function TabBarPillButton({ children, onPress, onLongPress, accessibilityState, accessibilityLabel, testID, style }) {
  const { colors: themeColors } = useTheme()
  const focused = !!accessibilityState?.selected
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[style, tabPillStyles.touchArea]}
    >
      <View style={[tabPillStyles.pill, focused && { backgroundColor: themeColors.tabFill }]}>
        {children}
      </View>
    </Pressable>
  )
}

const tabPillStyles = StyleSheet.create({
  touchArea: { alignItems: 'center', justifyContent: 'center' },
  pill: {
    alignItems: 'center', justifyContent: 'center',
    // Looks audit: was 14. On a 390 wide phone each of the five slots is 78 wide, so
    // 28 of padding left 50 for the label and cut 'Ad Board' and 'Messages' short.
    paddingHorizontal: 4, paddingVertical: 6, minWidth: 64,
    borderRadius: 14,
  },
})

// Never rendered: the Post tab's press is intercepted above.
function PostTabPlaceholder() { return null }

function MainTabsInner() {
  // L4: the tab bar used hard-coded heights (88/68) that ignore the actual
  // safe-area inset, so labels clip on Android/web where insets.bottom
  // varies by device (gesture nav, browser chrome, etc). Deriving both the
  // height and its own bottom padding from useSafeAreaInsets() keeps the
  // bar exactly tall enough for its content plus whatever inset the device
  // actually reports.
  const insets = useSafeAreaInsets()
  const { colors: themeColors } = useTheme()
  return (
    <Tab.Navigator
      screenListeners={{ tabPress: () => tap() }}
      screenOptions={{
        headerShown: false,
        // Suspend a tab's screen once you leave it, so Home's feed and photos stop
        // working in the background while you sit on another tab. Its state is kept.
        freezeOnBlur: true,
        tabBarStyle: {
          backgroundColor: themeColors.surface,
          borderTopColor: themeColors.border,
          borderTopWidth: 1,
          height: 56 + insets.bottom,
          paddingBottom: insets.bottom + (Platform.OS === 'ios' ? 8 : 12),
          paddingTop: 10,
        },
        tabBarActiveTintColor:   themeColors.accentBg,
        tabBarInactiveTintColor: themeColors.textTertiary,
        tabBarLabelStyle: { fontFamily: fonts.sansMedium, fontSize: 11, marginTop: 2 },
        // Bigger system text sizes must not push labels past their slot.
        tabBarAllowFontScaling: false,
        tabBarButton: TabBarPillButton,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{ tabBarIcon: ({ color, focused }) => <TabIcon Icon={Home} color={color} focused={focused} />, tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="AdBoard"
        component={AdBoardStack}
        options={{ tabBarIcon: ({ color, focused }) => <TabIcon Icon={Tag} color={color} focused={focused} />, tabBarLabel: 'Ad Board' }}
      />
      {/* Post is a bare "+", no circle. It never becomes the active tab: it
          opens the composer on top of wherever you are. */}
      <Tab.Screen
        name="Post"
        component={PostTabPlaceholder}
        options={{ tabBarIcon: ({ color, focused }) => <TabIcon Icon={Plus} size={30} color={color} focused={focused} strokeWidth={2.1} />, tabBarLabel: 'Post' }}
        listeners={({ navigation }) => ({
          tabPress: e => {
            e.preventDefault()
            navigation.navigate('Home', { screen: 'Composer' })
          },
          // Hold the + to jump straight to what you want to make.
          tabLongPress: () => {
            const open = params => navigation.navigate('Home', params)
            Alert.alert('Make something', undefined, [
              { text: 'Take', onPress: () => open({ screen: 'Composer', params: { initialTab: 'thread' } }) },
              { text: 'Post', onPress: () => open({ screen: 'Composer', params: { initialTab: 'post' } }) },
              { text: 'Clip', onPress: () => open({ screen: 'Composer', params: { initialTab: 'clip' } }) },
              { text: 'Live', onPress: () => open({ screen: 'LiveCapture' }) },
              { text: 'Cancel', style: 'cancel' },
            ])
          },
        })}
      />
      <Tab.Screen
        name="Messages"
        component={MessagesStack}
        options={{ tabBarIcon: ({ color, focused }) => <TabIcon Icon={MessageSquare} color={color} focused={focused} />, tabBarLabel: 'Messages' }}
      />
      {/* Directory is no longer a tab (founder decision 2026-11-17): people live
          in Messages > Discover. The route stays registered, hidden from the bar,
          so existing links to it keep working. */}
      <Tab.Screen
        name="Directory"
        component={DirectoryStack}
        options={{ tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        options={{ tabBarIcon: ({ color, focused }) => <TabIcon Icon={User} color={color} focused={focused} />, tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  )
}

// Task #84: a founder audit found the tab bar's own mix (Home, Ad Board,
// Messages, Directory, Profile) is the right one and should stay as-is, but
// flagged that "Foundation Blueprint" and "Elevation Blueprint" — both
// reached from the Home tab, via its Quick Access tiles or the hamburger
// drawer — don't self-explain to a first-time user. Rather than restructure
// or relabel anything, the fix is this one-time coach mark pointing at the
// Home tab. Persisted the same way BlueprintTourScreen persists "tour seen"
// — a per-user AsyncStorage flag — so it survives app restarts and never
// repeats once dismissed.
const COACH_MARK_SEEN_KEY_PREFIX = 'btb_tab_coachmark_seen_'

// ── App Shell — Drawer wraps the bottom-tab app ─────────────────────────────────
// A real drawer navigator, separate from (and layered above) the existing
// bottom tabs — opened via the hamburger icon on each of the 5 root tab
// screens (Home, Ad Board, Messages, Directory, Profile). Its 8 items jump
// straight to a Home-stack screen or the Ad Board tab; the bottom tabs are
// still there underneath for the 5 primary sections.
function AppShell() {
  // Push permission is asked for here, not on cold launch or from the auth
  // screens — this only ever renders once someone is signed in and past the
  // first-launch tour, i.e. the first point where asking actually has
  // context ("notify me about my Blueprint") rather than being a blind
  // launch-time prompt. See usePushRegistration/pushNotifications.js.
  usePushRegistration()
  useNotificationDeepLinking()

  const { user } = useAuth()
  const { enabled: foundationOpen } = useFoundationEnabled()
  const [showCoachMark, setShowCoachMark] = useState(false)

  // Same "only once AppShell has actually mounted" reasoning as the push
  // prompt above: AppShell only ever renders once someone is past the
  // first-launch tour (new users land here the instant the tour's
  // "Start exploring" finishes; existing users land here on their next
  // normal app open). A short delay before showing keeps this from ever
  // overlapping the tour's own finish transition or the splash→app swap —
  // it appears a beat after the Home tab is already settled on screen,
  // never alongside it.
  useEffect(() => {
    if (!user?.id) return
    let cancelled = false
    let timer
    AsyncStorage.getItem(`${COACH_MARK_SEEN_KEY_PREFIX}${user.id}`)
      .then(seen => {
        if (cancelled || seen) return
        timer = setTimeout(() => { if (!cancelled) setShowCoachMark(true) }, 700)
      })
      .catch(() => {}) // fail closed, never show over a storage read error
    return () => { cancelled = true; clearTimeout(timer) }
  }, [user?.id])

  // Only over Home. It used to sit on top of every screen until closed, and on a chat it
  // covered the box you type in.
  const [onHome, setOnHome] = useState(true)
  useEffect(() => {
    if (!showCoachMark) return undefined
    const check = () => setOnHome(navigationRef.isReady() && navigationRef.getCurrentRoute()?.name === 'HomeMain')
    check()
    return navigationRef.addListener('state', check)
  }, [showCoachMark])

  function dismissCoachMark() {
    setShowCoachMark(false)
    if (user?.id) {
      AsyncStorage.setItem(`${COACH_MARK_SEEN_KEY_PREFIX}${user.id}`, '1').catch(() => {})
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <Drawer.Navigator
        screenOptions={{
          headerShown: false,
          drawerType: 'front',
          overlayColor: 'rgba(15,23,32,0.5)',
          drawerStyle: { width: '100%', backgroundColor: '#0E1C34' },
          swipeEdgeWidth: 40,
        }}
        drawerContent={props => <SidebarDrawer {...props} />}
      >
        <Drawer.Screen name="MainTabs" component={MainTabs} />
      </Drawer.Navigator>
      {/* The callout is about Foundation and Elevation, so it waits until Foundation is open. */}
      {showCoachMark && onHome && foundationOpen && <TabCoachMark onDismiss={dismissCoachMark} />}
    </View>
  )
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="Welcome"        component={WelcomeScreen}       />
      <Stack.Screen name="SignIn"         component={SignInScreen}         options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="SignUp"         component={SignUpScreen}         options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="VerifyEmail"    component={VerifyEmailScreen}    options={{ animation: 'slide_from_right' }} />
    </Stack.Navigator>
  )
}

// ── Splash Screen ─────────────────────────────────────────────────────────────
// Shown while auth state resolves — every app open, not just cold start
// (getSession() is always async). This used to be its own fade+scale
// wrapper around a live <UBPLogo> Text; it's now the same LoadingScreen
// used pre-fonts-loaded in App.jsx, so there's exactly one loading surface
// in the whole app (one navy+shine screen, not two visually different
// ones), and one less place a live custom-font Text can ever flash.
function SplashScreen() {
  return <LoadingScreen still />
}

export default function RootNavigator() {
  const { user, loading } = useAuth()
  // null = not checked yet, true/false once we know. Re-checked per user id
  // so switching accounts (or a fresh guest session) re-evaluates rather
  // than reusing a stale answer from a previous user on the same device.
  const [tourSeen, setTourSeen] = useState(null)

  useEffect(() => {
    if (!user?.id) { setTourSeen(null); return }
    let cancelled = false
    AsyncStorage.getItem(`${TOUR_SEEN_KEY_PREFIX}${user.id}`)
      .then(v => { if (!cancelled) setTourSeen(!!v) })
      .catch(() => { if (!cancelled) setTourSeen(true) }) // fail open, never block entry to the app over a storage read error
    return () => { cancelled = true }
  }, [user?.id])

  if (loading) {
    return <SplashScreen />
  }

  if (!user) {
    return <AuthStack />
  }

  if (tourSeen === null) {
    return <SplashScreen />
  }

  if (!tourSeen) {
    return <OnboardingScreen onFinish={() => setTourSeen(true)} />
  }

  return <AppShell />
}
