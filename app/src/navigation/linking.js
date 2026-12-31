import * as Linking from 'expo-linking'

// Deep-link config for the website↔app handoff (e.g. the "Open the App" button
// on the website's post-checkout page). Linking.createURL('/') resolves to the
// right prefix automatically for whichever environment is actually running —
// an exp:// dev-server URL under Expo Go (what every current tester uses,
// since there's no standalone build yet), or the uniblueprint:// scheme once
// a real build exists (app.json's "scheme"). Both work with the same config,
// so this isn't dead code waiting on a store release — it's live today.
//
// https:// prefixes are listed for forward-compatibility (so a share link
// typed as a normal https URL still opens the app once it's installed), but
// won't actually open the app from a browser tap until universal links are
// verified with Apple/Google — that needs Desmond's Apple Team ID and Android
// signing cert fingerprint hosted as apple-app-site-association / assetlinks.json
// on the website, which isn't available in this environment. Until then these
// prefixes are inert on web but harmless.
//
// Only route names that exist in the tree RootNavigator actually mounts at
// deep-link time will match — an auth-only path (sign-in, sign-up) resolves
// while signed out, an app path (profile, foundation, ...) resolves once
// signed in. There's no redirect-after-auth handoff yet (tapping a "profile"
// link while signed out just lands on the sign-in screen, not back on the
// original target after signing in) — a reasonable v2, not built here.
export const linking = {
  prefixes: [
    Linking.createURL('/'),
    'uniblueprint://',
    'https://uniblueprint.ie',
    'https://www.uniblueprint.ie',
  ],
  config: {
    screens: {
      // Auth stack — mounted while signed out
      Welcome:        'welcome',
      SignIn:         'sign-in',
      SignUp:         'sign-up',
      ForgotPassword: 'forgot-password',
      VerifyEmail:    'verify-email',

      // Main tabs — mounted while signed in, behind the Drawer's single
      // "MainTabs" screen (Drawer > MainTabs > Tab.Navigator > each tab's own
      // Stack.Navigator). Without this MainTabs level, React Navigation can't
      // match any nested path and every deep link falls back to the Drawer's
      // default screen (Home).
      MainTabs: {
        screens: {
          Home: {
            screens: {
              HomeMain:      'home',
              Foundation:    'foundation',
              Elevation:     'elevation',
              CampusConnect: 'campus-connect',
              CourseConnect: 'course-connect',
              CampusBoards:  'campus-boards',
              BusySpots:     'busy-spots',
              StudyRooms:    'study-rooms',
              CommuteBuddy:  'commute-buddy',
              CampusRanked:  'campus-ranked',
              CampusToolkit: 'campus-toolkit',
              CampusPulseArchive: 'campus-pulse-past',
              RoomyPartner:  'roomy',
              ModuleQA:      'course-qa',
              ResourceFinder: 'resource-finder',
              StudyResources: 'study-resources',
              Lifestyle:     'lifestyle',
              Budgeting:     'budgeting',
              SplitBill:     'split-the-bill',
              Calendar:      'calendar',
              TimeCapsule:   'time-capsule',
              HubHome:       'hub',
              HubProjects:   'hub/projects',
              HubSprint:     'hub/sprint',
              HubLearn:      'hub/learn',
              HubLibrary:    'hub/library',
              HubSkills:     'hub/skills',
              HubEvidence:   'hub/evidence',
              HubBuddy:      'hub/buddy',
              HubToolkit:    'hub/toolkit',
              HubFriday:     'hub/friday',
              HubLockers:    'hub/lockers',
              HubTeam:       'hub/team',
            },
          },
          AdBoard: {
            screens: { AdBoardMain: 'ad-board', WeeklyBlueprint: 'weekly-blueprint', AwardsVoting: 'awards-voting', Blog: 'blog', Marketplace: 'marketplace' },
          },
          Messages: {
            screens: { MessagesMain: 'messages' },
          },
          Directory: {
            screens: { DirectoryMain: 'directory' },
          },
          Profile: {
            screens: {
              ProfileMain: { path: 'profile', alias: ['subscription', 'pro'] }, // several paths, same destination, membership status lives on Profile
              About:       'about',
              Pricing:     'pricing',
              PrivacyData: 'privacy',
              ParentInfo:  'for-parents',
              Settings:    'settings',
              BlueprintTour: 'tour',
            },
          },
        },
      },
    },
  },
}
