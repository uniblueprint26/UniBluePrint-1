import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useScrollToTop } from './hooks/useScrollToTop'
import { useUTMCapture } from './hooks/useUTMCapture'
import { useReferralCapture } from './hooks/useReferralCapture'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/auth/ProtectedRoute'
import RequireRole from './components/auth/RequireRole'
import PageLoader from './components/layout/PageLoader'

const BehindTheBlueprintPage = lazy(() => import('./pages/BehindTheBlueprintPage'))
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage'))
const ElevationCoachProfilePage = lazy(() => import('./pages/ElevationCoachProfilePage'))
const ElevationCoachBookingPage = lazy(() => import('./pages/ElevationCoachBookingPage'))
const PricingPage = lazy(() => import('./pages/PricingPage'))
const FreeTrialPage = lazy(() => import('./pages/FreeTrialPage'))
const PartnersPage = lazy(() => import('./pages/PartnersPage'))
const JoinPage = lazy(() => import('./pages/JoinPage'))
const ContributorsLandingPage = lazy(() => import('./pages/contributors/ContributorsLandingPage'))
const ContributorDashboardPage = lazy(() => import('./pages/contributors/ContributorDashboardPage'))
const ContributorUploadPage = lazy(() => import('./pages/contributors/ContributorUploadPage'))
const CvBuilderPage = lazy(() => import('./pages/foundation/CvBuilderPage'))
const CvReviewPage = lazy(() => import('./pages/foundation/CvReviewPage'))
const JobSearchSupportPage = lazy(() => import('./pages/foundation/JobSearchSupportPage'))
const LinkedInOptimisationPage = lazy(() => import('./pages/foundation/LinkedInOptimisationPage'))
const CoverLetterBuilderPage = lazy(() => import('./pages/foundation/CoverLetterBuilderPage'))
const CoverLetterReviewPage = lazy(() => import('./pages/foundation/CoverLetterReviewPage'))
const ApplicationFormPage = lazy(() => import('./pages/foundation/ApplicationFormPage'))
const InterviewPrepPage = lazy(() => import('./pages/foundation/InterviewPrepPage'))
const PersonalStatementPage = lazy(() => import('./pages/foundation/PersonalStatementPage'))
const PortfolioBuildingPage = lazy(() => import('./pages/foundation/PortfolioBuildingPage'))
const MyDocumentsPage = lazy(() => import('./pages/foundation/MyDocumentsPage'))
const CareerProfilePage = lazy(() => import('./pages/foundation/CareerProfilePage'))
const HandlerQueuePage = lazy(() => import('./pages/handler/HandlerQueuePage'))
const HelpPage = lazy(() => import('./pages/HelpPage'))
const SubscriptionSuccessPage = lazy(() => import('./pages/SubscriptionSuccessPage'))
const FoundationPaymentSuccessPage = lazy(() => import('./pages/FoundationPaymentSuccessPage'))
const SubscriptionManagementPage = lazy(() => import('./pages/SubscriptionManagementPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const ServerErrorPage = lazy(() => import('./pages/ServerErrorPage'))

const PortalApp = lazy(() => import('./components/portal/PortalApp'))
const FounderDashboardPage = lazy(() => import('./pages/admin/FounderDashboardPage'))
const OperationsDashboardPage = lazy(() => import('./pages/admin/OperationsDashboardPage'))
const FinanceDashboardPage = lazy(() => import('./pages/admin/FinanceDashboardPage'))
const LegalDashboardPage = lazy(() => import('./pages/admin/LegalDashboardPage'))
const TechDashboardPage = lazy(() => import('./pages/admin/TechDashboardPage'))
const OutreachDashboardPage = lazy(() => import('./pages/admin/OutreachDashboardPage'))
const MarketingDashboardPage = lazy(() => import('./pages/admin/MarketingDashboardPage'))
const CoDirectorDashboardPage = lazy(() => import('./pages/admin/CoDirectorDashboardPage'))
const PartnerPortalPage = lazy(() => import('./pages/portal/PartnerPortalPage'))

const TermsPage = lazy(() => import('./pages/legal/TermsPage'))
const PrivacyPage = lazy(() => import('./pages/legal/PrivacyPage'))
const DeleteAccountPage = lazy(() => import('./pages/legal/DeleteAccountPage'))
const ChildSafetyPage = lazy(() => import('./pages/legal/ChildSafetyPage'))
const CookiesPage = lazy(() => import('./pages/legal/CookiesPage'))
const RefundPolicyPage = lazy(() => import('./pages/legal/RefundPolicyPage'))
const AccessibilityPage = lazy(() => import('./pages/legal/AccessibilityPage'))

// New public look (generated from the approved mockups). The old page files are still in src/pages
// and can be switched back by pointing the routes below at them again.
const NwHome = lazy(() => import('./pages/newlook/NwHome'))
const NwAbout = lazy(() => import('./pages/newlook/NwAbout'))
const NwFoundation = lazy(() => import('./pages/newlook/NwFoundation'))
const NwElevation = lazy(() => import('./pages/newlook/NwElevation'))
const NwLifestyle = lazy(() => import('./pages/newlook/NwLifestyle'))
const NwCommunity = lazy(() => import('./pages/newlook/NwCommunity'))
const NwCompass = lazy(() => import('./pages/newlook/NwCompass'))
const NwDownload = lazy(() => import('./pages/newlook/NwDownload'))
const NwGet = lazy(() => import('./pages/newlook/NwGet'))
const NwLinks = lazy(() => import('./pages/newlook/NwLinks'))
const NwApp = lazy(() => import('./pages/newlook/NwApp'))
const NwPartners = lazy(() => import('./pages/newlook/NwPartners'))
const NwUniversities = lazy(() => import('./pages/newlook/NwUniversities'))
const NwContact = lazy(() => import('./pages/newlook/NwContact'))
const NwJoinTeam = lazy(() => import('./pages/newlook/NwJoinTeam'))
const NwFaqs = lazy(() => import('./pages/newlook/NwFaqs'))
const NwSafety = lazy(() => import('./pages/newlook/NwSafety'))
const NwWeeklyBlueprint = lazy(() => import('./pages/newlook/NwWeeklyBlueprint'))
const NwParents = lazy(() => import('./pages/newlook/NwParents'))
const NwPress = lazy(() => import('./pages/newlook/NwPress'))
const NwWaitlist = lazy(() => import('./pages/newlook/NwWaitlist'))
const NwPlacements = lazy(() => import('./pages/newlook/NwPlacements'))

const BudgetingPage = lazy(() => import('./pages/BudgetingPage'))
const AdBoardPage = lazy(() => import('./pages/AdBoardPage'))

const PriorityPage = lazy(() => import('./pages/priority/PriorityPage'))
const PriorityEventPage = lazy(() => import('./pages/priority/PriorityEventPage'))
const PrioritySuccessPage = lazy(() => import('./pages/priority/PrioritySuccessPage'))
const PriorityTicketsPage = lazy(() => import('./pages/priority/PriorityTicketsPage'))
const PriorityTermsPage = lazy(() => import('./pages/priority/PriorityTermsPage'))

const BlogPage = lazy(() => import('./pages/blog/BlogPage'))
const BlogPostPage = lazy(() => import('./pages/blog/BlogPostPage'))

const SignUpPage = lazy(() => import('./pages/auth/SignUpPage'))
const SignInPage = lazy(() => import('./pages/auth/SignInPage'))
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'))
const VerifyEmailPage = lazy(() => import('./pages/auth/VerifyEmailPage'))

function AppRoutes() {
  useScrollToTop()
  useUTMCapture()
  useReferralCapture()

  return (
    <Routes>
      <Route path="/links" element={<NwLinks />} />
      <Route path="/app" element={<NwApp />} />
      <Route element={<Layout />}>
        <Route path="/" element={<NwHome />} />
        <Route path="/about" element={<NwAbout />} />
        <Route path="/behind-the-blueprint" element={<BehindTheBlueprintPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/foundation-blueprint" element={<NwFoundation />} />
        <Route path="/elevation-blueprint" element={<NwElevation />} />
        {/* Public, no auth wall — a single coach's shareable preview link
            (the "Partiful pattern": works for someone signed out with no
            app, see ElevationCoachProfilePage.jsx's own comment). Not
            wrapped in ProtectedRoute, same reasoning as book-coach below. */}
        <Route path="/elevation/coach/:id" element={<ElevationCoachProfilePage />} />
        {/* Not wrapped in ProtectedRoute — the page itself shows a sign-in
            prompt that keeps the coach/booking query params (coach, name,
            category) intact across that detour, rather than losing them to
            ProtectedRoute's redirect. This is what the app's "Book a Coach"
            button deep-links iOS users to instead of its in-app
            CoachBookingScreen flow, see constants/site.js's
            coachBookingUrl() on the app side. */}
        <Route path="/elevation/book-coach" element={<ElevationCoachBookingPage />} />
        <Route path="/lifestyle-blueprint" element={<NwLifestyle />} />
        <Route path="/campus-connect" element={<NwCommunity />} />
        <Route path="/course-connect" element={<NwCommunity />} />
        <Route path="/course-compass" element={<NwCompass />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/free-trial" element={<FreeTrialPage />} />
        <Route path="/september-trial" element={<Navigate to="/free-trial" replace />} />
        <Route path="/for-universities" element={<NwUniversities />} />
        <Route path="/for-businesses" element={<NwPartners />} />
        <Route path="/budgeting" element={<BudgetingPage />} />
        <Route path="/ad-board" element={<AdBoardPage />} />
        <Route path="/partners" element={<PartnersPage />} />
        {/* Priority ticketing. Browsing and buying start without a login (buying
            asks you to sign in). /priority/success and /priority/tickets are
            matched before /priority/:slug, so those words (and terms) are not valid
            event slugs (the database refuses them). */}
        <Route path="/priority" element={<PriorityPage />} />
        <Route path="/priority/success" element={<PrioritySuccessPage />} />
        <Route
          path="/priority/tickets"
          element={
            <ProtectedRoute>
              <PriorityTicketsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/priority/terms" element={<PriorityTermsPage />} />
        <Route path="/priority/:slug" element={<PriorityEventPage />} />
        <Route path="/join" element={<JoinPage />} />
        <Route path="/contributors" element={<ContributorsLandingPage />} />
        <Route
          path="/contributors/dashboard"
          element={
            <ProtectedRoute>
              <ContributorDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contributors/upload"
          element={
            <ProtectedRoute>
              <ContributorUploadPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foundation/cv-builder"
          element={
            <ProtectedRoute>
              <CvBuilderPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foundation/cv-review"
          element={
            <ProtectedRoute>
              <CvReviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foundation/job-search-support"
          element={
            <ProtectedRoute>
              <JobSearchSupportPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foundation/linkedin-optimisation"
          element={
            <ProtectedRoute>
              <LinkedInOptimisationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foundation/cover-letter"
          element={
            <ProtectedRoute>
              <CoverLetterBuilderPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foundation/cover-letter-review"
          element={
            <ProtectedRoute>
              <CoverLetterReviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foundation/application-form-assistance"
          element={
            <ProtectedRoute>
              <ApplicationFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foundation/interview-preparation"
          element={
            <ProtectedRoute>
              <InterviewPrepPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foundation/personal-statement"
          element={
            <ProtectedRoute>
              <PersonalStatementPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foundation/portfolio-building"
          element={
            <ProtectedRoute>
              <PortfolioBuildingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foundation/my-documents"
          element={
            <ProtectedRoute>
              <MyDocumentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/foundation/career-profile"
          element={
            <ProtectedRoute>
              <CareerProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/handler/queue"
          element={
            <RequireRole roles={['handler', 'operations', 'co_director', 'founder', 'admin']}>
              <PortalApp hub="handler" />
            </RequireRole>
          }
        />
        <Route
          path="/handler/queue/classic"
          element={
            <RequireRole roles={['handler', 'operations', 'co_director', 'founder', 'admin']}>
              <HandlerQueuePage />
            </RequireRole>
          }
        />
        <Route path="/join-handler" element={<Navigate to="/join#handler-form" replace />} />
        <Route path="/join-coach" element={<Navigate to="/join#coach-form" replace />} />
        <Route path="/ambassadors" element={<Navigate to="/join#ambassador-form" replace />} />
        <Route path="/waitlist" element={<NwWaitlist />} />
        <Route path="/placements" element={<NwPlacements />} />
        <Route path="/join-team" element={<NwJoinTeam />} />
        <Route path="/safety" element={<NwSafety />} />
        <Route path="/weekly-blueprint" element={<NwWeeklyBlueprint />} />
        <Route path="/parents" element={<NwParents />} />
        <Route path="/press" element={<NwPress />} />
        <Route path="/faqs" element={<NwFaqs />} />
        <Route path="/contact" element={<NwContact />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/download" element={<NwDownload />} />
        <Route path="/get" element={<NwGet />} />
        <Route path="/coming-soon" element={<Navigate to="/waitlist" replace />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/delete-account" element={<DeleteAccountPage />} />
        <Route path="/child-safety" element={<ChildSafetyPage />} />
        <Route path="/cookies" element={<CookiesPage />} />
        <Route path="/refund-policy" element={<RefundPolicyPage />} />
        <Route path="/accessibility" element={<AccessibilityPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route
          path="/subscription-success"
          element={
            <ProtectedRoute>
              <SubscriptionSuccessPage />
            </ProtectedRoute>
          }
        />
        {/* Not ProtectedRoute — see FoundationPaymentSuccessPage.jsx's own
            comment on why (task #95: always reached from an app-opened
            external browser tab, not a logged-in website session). */}
        <Route path="/foundation/payment-success" element={<FoundationPaymentSuccessPage />} />
        <Route
          path="/subscription-management"
          element={
            <ProtectedRoute>
              <SubscriptionManagementPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/founder"
          element={
            <RequireRole allow={['founder', 'admin', 'co_director']}>
              <PortalApp hub="founder" />
            </RequireRole>
          }
        />
        <Route
          path="/admin/founder/classic"
          element={
            <RequireRole allow={['founder', 'admin', 'co_director']}>
              <FounderDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/operations"
          element={
            <RequireRole allow={['operations', 'founder', 'admin', 'co_director']}>
              <PortalApp hub="operations" />
            </RequireRole>
          }
        />
        <Route
          path="/admin/operations/classic"
          element={
            <RequireRole allow={['operations', 'founder', 'admin', 'co_director']}>
              <OperationsDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/finance"
          element={
            <RequireRole allow={['finance', 'founder', 'admin', 'co_director']}>
              <PortalApp hub="finance" />
            </RequireRole>
          }
        />
        <Route
          path="/admin/finance/classic"
          element={
            <RequireRole allow={['finance', 'founder', 'admin', 'co_director']}>
              <FinanceDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/legal"
          element={
            <RequireRole allow={['legal', 'founder', 'admin', 'co_director']}>
              <PortalApp hub="legal" />
            </RequireRole>
          }
        />
        <Route
          path="/admin/legal/classic"
          element={
            <RequireRole allow={['legal', 'founder', 'admin', 'co_director']}>
              <LegalDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/tech"
          element={
            <RequireRole allow={['tech', 'founder', 'admin', 'co_director']}>
              <PortalApp hub="tech" />
            </RequireRole>
          }
        />
        <Route
          path="/admin/tech/classic"
          element={
            <RequireRole allow={['tech', 'founder', 'admin', 'co_director']}>
              <TechDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/outreach"
          element={
            <RequireRole allow={['outreach', 'founder', 'admin', 'co_director']}>
              <PortalApp hub="outreach" />
            </RequireRole>
          }
        />
        <Route
          path="/admin/outreach/classic"
          element={
            <RequireRole allow={['outreach', 'founder', 'admin', 'co_director']}>
              <OutreachDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/marketing"
          element={
            <RequireRole allow={['marketing', 'founder', 'admin', 'co_director']}>
              <PortalApp hub="marketing" />
            </RequireRole>
          }
        />
        <Route
          path="/admin/marketing/classic"
          element={
            <RequireRole allow={['marketing', 'founder', 'admin', 'co_director']}>
              <MarketingDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin/co-director"
          element={
            <RequireRole allow={['co_director', 'founder', 'admin']}>
              <PortalApp hub="co_director" />
            </RequireRole>
          }
        />
        <Route
          path="/admin/co-director/classic"
          element={
            <RequireRole allow={['co_director', 'founder', 'admin']}>
              <CoDirectorDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/portal/partner"
          element={
            <RequireRole allow={['business', 'operations', 'founder', 'admin', 'co_director']}>
              <PartnerPortalPage />
            </RequireRole>
          }
        />
        <Route path="/500" element={<ServerErrorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <AppRoutes />
    </Suspense>
  )
}
