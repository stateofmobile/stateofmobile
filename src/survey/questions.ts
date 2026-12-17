// State of Mobile Development 2027 survey: every section and question, in display order.
// Answers are keyed by question `id`, so changing an id after launch splits its results in two.
// `validate` runs at build time and fails the build on a duplicate id or a condition that points nowhere.

/** 'email' is sent outside the anonymous answers, see survey.ts. */
export type QuestionType = 'single' | 'multi' | 'short' | 'long' | 'email';
/** Show the section or question only if question `id` (asked earlier) has at least one of these answers. */
export interface ShowIf { id: string; anyOf: string[] }

export interface Question {
  id: string;
  title: string;
  type: QuestionType;
  /** Choices for 'single' and 'multi'. An 'Other' choice gets a free-text field. */
  options?: string[];
  guidance?: string;
  /** Placeholder of a text field. */
  prompt?: string;
  /** Maximum number of choices for 'multi'. */
  max?: number;
  showIf?: ShowIf;
}

export interface Section {
  title: string;
  description?: string;
  showIf?: ShowIf;
  questions: Question[];
}

export interface Survey { title: string; sections: Section[] }

/** URL of a section's page, from its title: 'Platforms & frameworks' is served at /platforms-frameworks. */
export const sectionSlug = (s: Section) => s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const survey: Survey = {
  title: 'State of Mobile 2027',
  sections: [
    {
      title: 'About you',
      description: 'A little context helps make the results more meaningful. No name or email required.',
      questions: [
        {
          id: 'role',
          title: 'Which best describes your primary role?',
          type: 'single',
          options: [
            'Mobile developer / engineer',
            'Full-stack / software developer',
            'Tech lead / architect',
            'Engineering manager',
            'QA / test engineer',
            'Student / learning',
            'Designer / product role',
            'Other',
          ],
        },
        {
          id: 'experience',
          title: 'How long have you been developing mobile applications?',
          type: 'single',
          options: [
            'Less than 1 year',
            '1–2 years',
            '3–5 years',
            '6–10 years',
            '10-20 years',
            'More than 20 years',
          ],
        },
        {
          id: 'country',
          title: 'Where are you primarily based?',
          type: 'short',
          guidance: 'Country only; please do not enter your city or address.',
          prompt: 'e.g. France',
        },
        {
          id: 'mobile_team_size',
          title: 'How many engineers work on your main mobile product?',
          type: 'single',
          options: [
            'Just me',
            '2–5',
            '6–10',
            '11–25',
            '26–50',
            '51+',
            'Not applicable',
          ],
        },
        {
          id: 'product_users',
          title: 'How many monthly active users does your main mobile product have?',
          type: 'single',
          guidance: 'A rough estimate is fine.',
          options: [
            'Not released yet',
            'Fewer than 1,000',
            '1,000–10,000',
            '10,000–100,000',
            '100,000–1 million',
            '1–10 million',
            'More than 10 million',
            'Not sure',
          ],
        },
        {
          id: 'ide',
          title: 'Which IDEs or editors do you use for mobile development?',
          type: 'multi',
          options: [
            'Android Studio',
            'IntelliJ IDEA',
            'Xcode',
            'VS Code',
            'Zed',
            'Vim / Neovim',
            'Emacs',
            'None, agents types for me',
            'Other',
          ],
        },
        {
          id: 'gender',
          title: 'How do you describe your gender?',
          type: 'single',
          guidance: 'Optional. Used only to understand the diversity of the community.',
          options: [
            'Woman',
            'Man',
            'Non-binary',
            'Prefer not to say',
          ],
        },
      ],
    },
    {
      title: 'Platforms & frameworks',
      description: 'Native and cross-platform answers live side by side. Think about your work over the past 12 months.',
      questions: [
        {
          id: 'platforms_used',
          title: 'Which platforms have you developed for in the past 12 months?',
          type: 'multi',
          options: [
            'Android',
            'iOS',
            'Web',
            'Other',
          ],
        },
        {
          id: 'device_types',
          title: 'Which form factors do you actively develop for?',
          type: 'multi',
          options: [
            'Phones',
            'Tablets / large screens',
            'Foldables',
            'Watches / wearables',
            'TVs',
            'Cars / in-vehicle',
            'XR / spatial devices',
            'Agents',
            'Other',
          ],
        },
        {
          id: 'frameworks_used',
          title: 'Which framework have you used in the past 12 months?',
          type: 'multi',
          guidance: 'Each framework you select adds a short framework-specific section after this one.',
          options: [
            'Native Android',
            'Native iOS',
            'Flutter',
            'React Native',
            'Kotlin Multiplatform (shared logic)',
            'Compose Multiplatform (shared UI)',
            'Mobile web',
            'Other',
          ],
        },
      ],
    },
    {
      title: 'Native Android',
      showIf: { id: 'frameworks_used', anyOf: ['Native Android'] },
      questions: [
        {
          id: 'and_ui',
          title: 'What UI technology do you use most?',
          type: 'single',
          options: [
            'Jetpack Compose',
            'Android Views / XML',
            'A mix of Compose and Views',
            'Other',
          ],
        },
        {
          id: 'and_minsdk',
          title: 'What is your main app’s minimum supported Android version?',
          type: 'single',
          options: [
            'Android 8 or earlier',
            'Android 9–10',
            'Android 11–12',
            'Android 13–14',
            'Android 15+',
            'Unsure / not applicable',
          ],
        },
        {
          id: 'and_build',
          title: 'What build setup does your team primarily use?',
          type: 'single',
          options: [
            'Gradle with Kotlin DSL',
            'Gradle with Groovy DSL',
            'Bazel / other',
            'Not sure',
          ],
        },
        {
          id: 'and_pain',
          title: 'What are your biggest Android-specific pain points?',
          type: 'multi',
          max: 3,
          options: [
            'Gradle / build performance',
            'Android Studio',
            'Device / OEM fragmentation',
            'Background restrictions',
            'Play policies / distribution',
            'Compose UI / state',
            'Dependency upgrades',
            'Tests / emulators',
            'Other',
          ],
        },
        {
          id: 'and_ask',
          title: 'What would you most like the Android team to improve?',
          type: 'long',
          prompt: 'Optional',
        },
      ],
    },
    {
      title: 'Native iOS',
      showIf: { id: 'frameworks_used', anyOf: ['Native iOS'] },
      questions: [
        {
          id: 'ios_ui',
          title: 'What UI technology do you use most?',
          type: 'single',
          options: [
            'SwiftUI',
            'UIKit',
            'A mix of SwiftUI and UIKit',
            'Other',
          ],
        },
        {
          id: 'ios_min',
          title: 'What is the minimum iOS version supported by your main app?',
          type: 'single',
          options: [
            'iOS 16 or earlier',
            'iOS 17',
            'iOS 18',
            'iOS 26',
            'iOS 27 or later',
            'Unsure / not applicable',
          ],
        },
        {
          id: 'ios_concurrency',
          title: 'Which concurrency or reactive tools do you use?',
          type: 'multi',
          options: [
            'Swift async/await',
            'Swift actors',
            'Combine',
            'Grand Central Dispatch',
            'RxSwift',
            'Other',
          ],
        },
        {
          id: 'ios_pain',
          title: 'What are your biggest iOS-specific pain points?',
          type: 'multi',
          max: 3,
          options: [
            'Xcode / builds',
            'SwiftUI limitations',
            'Swift language / tooling',
            'Signing / provisioning',
            'App Store review',
            'OS compatibility',
            'Tests / simulators',
            'Interoperability',
            'Other',
          ],
        },
        {
          id: 'ios_ask',
          title: 'What would you most like the Apple developer tools team to improve?',
          type: 'long',
          prompt: 'Optional',
        },
      ],
    },
    {
      title: 'Flutter',
      showIf: { id: 'frameworks_used', anyOf: ['Flutter'] },
      questions: [
        {
          id: 'fl_state',
          title: 'Which state management approaches do you use?',
          type: 'multi',
          options: [
            'Riverpod',
            'BLoC / Cubit',
            'Provider',
            'GetX',
            'MobX',
            'setState / built-in',
            'Other',
          ],
        },
        {
          id: 'fl_nav',
          title: 'Which navigation approaches do you use?',
          type: 'multi',
          options: [
            'go_router',
            'Navigator APIs',
            'auto_route',
            'GetX routing',
            'Other',
          ],
        },
        {
          id: 'fl_native',
          title: 'How often do you write native Android/iOS code or use platform channels?',
          type: 'single',
          options: [
            'Very often',
            'Sometimes',
            'Rarely',
            'Never',
          ],
        },
        {
          id: 'fl_pain',
          title: 'What are your biggest Flutter-specific pain points?',
          type: 'multi',
          max: 3,
          options: [
            'Native integration / plugins',
            'Package quality',
            'App size',
            'Build / release tooling',
            'Performance',
            'Platform look and feel',
            'Web / desktop parity',
            'State management',
            'Other',
          ],
        },
        {
          id: 'fl_ask',
          title: 'What would most improve Flutter for you?',
          type: 'long',
          prompt: 'Optional',
        },
      ],
    },
    {
      title: 'React Native',
      showIf: { id: 'frameworks_used', anyOf: ['React Native'] },
      questions: [
        {
          id: 'rn_workflow',
          title: 'What is your primary React Native workflow?',
          type: 'single',
          options: [
            'Expo managed / development builds',
            'Expo with custom native code',
            'React Native Community CLI',
            'React Native embedded in an existing native app',
            'Other',
          ],
        },
        {
          id: 'rn_arch',
          title: 'How far has your team adopted the New Architecture?',
          type: 'single',
          options: [
            'Fully adopted',
            'Partially / migrating',
            'Not yet',
            'Not sure',
          ],
        },
        {
          id: 'rn_state',
          title: 'Which state management tools do you use?',
          type: 'multi',
          options: [
            'Redux / Redux Toolkit',
            'Zustand',
            'TanStack Query',
            'MobX',
            'React Context / hooks',
            'Jotai / Recoil',
            'Other',
          ],
        },
        {
          id: 'rn_pain',
          title: 'What are your biggest React Native-specific pain points?',
          type: 'multi',
          max: 3,
          options: [
            'Dependencies / upgrades',
            'Native module compatibility',
            'Debugging',
            'Performance',
            'Platform parity',
            'Build configuration',
            'Navigation',
            'Testing',
            'Other',
          ],
        },
        {
          id: 'rn_ask',
          title: 'What would most improve React Native for you?',
          type: 'long',
          prompt: 'Optional',
        },
      ],
    },
    {
      title: 'Kotlin Multiplatform',
      showIf: { id: 'frameworks_used', anyOf: ['Kotlin Multiplatform (shared logic)', 'Compose Multiplatform (shared UI)'] },
      questions: [
        {
          id: 'kmp_shared',
          title: 'What do you share across platforms?',
          type: 'multi',
          options: [
            'Domain / business logic',
            'Networking',
            'Persistence',
            'UI with Compose Multiplatform',
            'Tests',
            'Other',
          ],
        },
        {
          id: 'kmp_ios_ui',
          title: 'How is the iOS interface built?',
          type: 'single',
          options: [
            'SwiftUI',
            'UIKit',
            'Compose Multiplatform',
            'Mixed native and Compose UI',
            'No iOS target',
            'Other',
          ],
        },
        {
          id: 'kmp_stage',
          title: 'How mature is your KMP adoption?',
          type: 'single',
          options: [
            'Investigating / learning',
            'Prototype / proof of concept',
            'Partially in production',
            'Widely used in production',
          ],
        },
        {
          id: 'kmp_pain',
          title: 'What are your biggest KMP-specific pain points?',
          type: 'multi',
          max: 3,
          options: [
            'Xcode integration',
            'Kotlin / Swift interop',
            'Gradle / builds',
            'Library ecosystem',
            'Debugging / tooling',
            'Team organization',
            'Compose iOS maturity',
            'Other',
          ],
        },
        {
          id: 'kmp_ask',
          title: 'What would most improve Kotlin or Compose Multiplatform for you?',
          type: 'long',
          prompt: 'Optional',
        },
      ],
    },
    {
      title: 'Web',
      showIf: { id: 'frameworks_used', anyOf: ['Mobile web'] },
      questions: [
        {
          id: 'web_type',
          title: 'What kinds of mobile experiences do you build?',
          type: 'multi',
          options: [
            'Responsive websites',
            'Installable PWAs',
            'Capacitor / Ionic apps',
            'NativeScript apps',
            'Embedded web views',
            'Other',
          ],
        },
        {
          id: 'web_stack',
          title: 'What do you primarily use for UI?',
          type: 'single',
          options: [
            'React / Next.js',
            'Vue / Nuxt',
            'Angular',
            'Svelte / SvelteKit',
            'Plain web platform',
            'Other',
          ],
        },
        {
          id: 'web_pain',
          title: 'What limits your mobile web or hybrid apps most?',
          type: 'multi',
          max: 3,
          options: [
            'Background tasks',
            'Push notifications',
            'Offline behavior',
            'Hardware access',
            'Browser inconsistencies',
            'Store distribution',
            'Performance',
            'Native integrations',
            'Other',
          ],
        },
        {
          id: 'web_release',
          title: 'Do you publish through mobile app stores?',
          type: 'single',
          options: [
            'Yes, Apple and Google',
            'Only Apple',
            'Only Google',
            'Other',
            'Not sure',
          ],
        },
        {
          id: 'web_ask',
          title: 'What would most improve mobile web or hybrid development?',
          type: 'long',
          prompt: 'Optional',
        },
      ],
    },
    {
      title: 'Your approach',
      showIf: { id: 'frameworks_used', anyOf: ['Other'] },
      questions: [
        {
          id: 'other_stack',
          title: 'What is your primary development stack?',
          type: 'short',
          prompt: 'e.g. .NET MAUI, Unity, a custom stack…',
        },
        {
          id: 'other_reasons',
          title: 'What makes this approach a good fit?',
          type: 'long',
          prompt: 'Optional',
        },
        {
          id: 'other_pain',
          title: 'What frustrates you most about this approach?',
          type: 'long',
          prompt: 'Optional',
        },
      ],
    },
    {
      title: 'Architecture',
      description: 'The languages, UI systems and architectural approaches you use in real projects.',
      questions: [
        {
          id: 'app_strategy',
          title: 'How are the platforms of your main product implemented?',
          type: 'single',
          options: [
            'Separate codebases',
            'Shared business logic with native UI',
            'Shared logic and UI',
            'Single platform only',
            'Other',
          ],
        },
        {
          id: 'code_shared',
          title: 'Approximately how much code is shared between platforms?',
          type: 'single',
          options: [
            '0%',
            '1–25%',
            '26–50%',
            '51–75%',
            '76–100%',
            'Not applicable / unsure',
          ],
        },
        {
          id: 'architecture',
          title: 'Which patterns or architectural approaches do you use?',
          type: 'multi',
          options: [
            'MVVM',
            'MVI / UDF',
            'MVC',
            'MVP / VIPER',
            'Clean Architecture',
            'Redux / Flux',
            'Modular architecture',
            'No explicit pattern',
            'Other',
          ],
        },
        {
          id: 'dependency_injection',
          title: 'How do you handle dependency injection?',
          type: 'multi',
          options: [
            'Hilt',
            'Dagger',
            'Koin',
            'kotlin-inject / Metro',
            'Swinject / Factory / Needle',
            'Flutter (get_it, Riverpod, Provider)',
            'Manual / constructor injection',
            'Service locator (custom)',
            'No dependency injection',
            'Other',
          ],
        },
        {
          id: 'backend',
          title: 'How does your main mobile app communicate with services?',
          type: 'multi',
          options: [
            'REST APIs',
            'GraphQL',
            'gRPC',
            'WebSockets / realtime',
            'Firebase services',
            'Supabase',
            'Locally only / offline',
            'Other',
          ],
        },
        {
          id: 'local_data',
          title: 'What do you use for persistent on-device data?',
          type: 'multi',
          options: [
            'Room / SQLite',
            'Core Data / SwiftData',
            'Realm',
            'SQLDelight',
            'Key-value / preferences',
            'Browser storage / IndexedDB',
            'Custom / other',
            'No local storage',
          ],
        },
        {
          id: 'migration',
          title: 'Are you considering changing your main development approach?',
          type: 'single',
          options: [
            'Yes, in the next 12 months',
            'Investigating options',
            'No plans to change',
            'Not sure',
          ],
        },
      ],
    },
    {
      title: 'Quality & delivery',
      description: 'Tests, tooling, releases and everything that happens between a working build and a working app.',
      questions: [
        {
          id: 'testing_types',
          title: 'Which types of automated testing do you use?',
          type: 'multi',
          options: [
            'Unit',
            'Integration',
            'UI / component',
            'End-to-end',
            'Screenshot / snapshot',
            'Performance',
            'Accessibility',
            'None',
          ],
        },
        {
          id: 'testing_tools',
          title: 'Which mobile testing tools do you use?',
          type: 'multi',
          options: [
            'XCTest / XCUITest',
            'Espresso / UI Automator',
            'Robolectric',
            'Maestro',
            'Detox',
            'Appium',
            'Flutter test / integration_test',
            'Playwright / browser tests',
            'Other',
            'None',
          ],
        },
        {
          id: 'accessibility',
          title: 'How do you test accessibility in your mobile apps?',
          type: 'multi',
          options: [
            'Manual accessibility review',
            'Screen reader testing',
            'Automated accessibility checks',
            'Testing with people with disabilities',
            'We plan to, but not yet',
            'Not currently addressed',
            'Not applicable',
          ],
        },
        {
          id: 'cicd',
          title: 'Which CI/CD systems do you use for mobile delivery?',
          type: 'multi',
          options: [
            'GitHub Actions',
            'GitLab CI',
            'Bitrise',
            'Codemagic',
            'CircleCI',
            'Jenkins',
            'Xcode Cloud',
            'Azure DevOps',
            'Fastlane',
            'Other',
            'None',
          ],
        },
        {
          id: 'monitoring',
          title: 'Which observability or crash tools do you use?',
          type: 'multi',
          options: [
            'Firebase Crashlytics',
            'Sentry',
            'Bugsnag',
            'Datadog',
            'New Relic',
            'Kotzilla',
            'App Store Connect / Play Console metrics',
            'Custom tooling',
            'None',
          ],
        },
        {
          id: 'release_frequency',
          title: 'How often does your main mobile product release?',
          type: 'single',
          options: [
            'Daily / multiple times a week',
            'Weekly',
            'Every 2 weeks',
            'Monthly',
            'Less than monthly',
            'Not in production',
          ],
        },
        {
          id: 'distribution',
          title: 'Where do you distribute your apps?',
          type: 'multi',
          options: [
            'Apple App Store',
            'Google Play',
            'Alternative app stores',
            'Enterprise / private distribution',
            'Direct download / sideloading',
            'Web / PWA',
            'Not released yet',
          ],
        },
        {
          id: 'monetization',
          title: 'How does your main mobile product make money?',
          type: 'multi',
          options: [
            'Paid app (upfront purchase)',
            'In-app purchases',
            'Subscriptions',
            'Advertising',
            'Supports a paid product or service (e.g. banking, e-commerce, SaaS)',
            'Internal / enterprise tool',
            'Free / non-commercial',
            'Not sure',
            'Other',
          ],
        },
        {
          id: 'monetization_sdks',
          title: 'Which monetization SDKs or services do you use?',
          type: 'multi',
          options: [
            'StoreKit (Apple in-app purchases)',
            'Google Play Billing',
            'RevenueCat',
            'Adapty',
            'Qonversion',
            'Superwall',
            'Stripe',
            'Google AdMob',
            'AppLovin MAX',
            'Unity Ads / ironSource LevelPlay',
            'Meta Audience Network',
            'Custom / in-house',
            'None',
            'Other',
          ],
        },
        {
          id: 'pain_points',
          title: 'What causes the most friction in your mobile development workflow?',
          type: 'multi',
          guidance: 'Choose up to three.',
          max: 3,
          options: [
            'Build times',
            'IDE / editor tooling',
            'Debugging',
            'Dependencies and upgrades',
            'OS changes / fragmentation',
            'Device testing',
            'Flaky tests',
            'Performance / memory',
            'App signing / certificates',
            'App store reviews / policies',
            'Release automation',
            'Team coordination',
            'Other',
          ],
        },
      ],
    },
    {
      title: 'AI',
      description: 'How AI affects your work today, and what you expect to matter tomorrow.',
      questions: [
        {
          id: 'ai_frequency',
          title: 'How often do you use AI tools when developing mobile apps?',
          type: 'single',
          options: [
            'Multiple times a day',
            'Daily',
            'Weekly',
            'Rarely',
            'Never',
          ],
        },
        {
          id: 'ai_tools',
          title: 'Which AI development tools have you used?',
          type: 'multi',
          options: [
            'Claude',
            'Codex',
            'Gemini',
            'Other',
            'None',
          ],
        },
        {
          id: 'ai_code_share',
          title: 'Roughly what share of the code you write is AI-generated?',
          type: 'single',
          guidance: 'Your perception, not a measured figure.',
          options: [
            '0%',
            '1–10%',
            '11–25%',
            '26–50%',
            '51–75%',
            '75-99%',
            '100%',
            'Not sure',
          ],
        },
        {
          id: 'ai_mental_state',
          title: '"Overall, AI has had a positive impact on my mental state." How much do you agree?',
          type: 'single',
          options: [
            'Strongly agree',
            'Somewhat agree',
            'Neither agree nor disagree',
            'Somewhat disagree',
            'Strongly disagree',
            'Not sure / not using AI',
          ],
        },
      ],
    },
    {
      title: 'Career',
      description: 'Where you are in your career and where you see it going. All questions in this section are optional.',
      questions: [
        {
          id: 'employment_status',
          title: 'What is your current employment status?',
          type: 'single',
          options: [
            'Employee',
            'Freelance / contractor',
            'Entrepreneur / founder',
            'Student',
            'Unemployed / looking for work',
            'Retired',
            'Other',
          ],
        },
        {
          id: 'remote_work',
          title: 'How much do you work remotely?',
          type: 'single',
          options: [
            'Fully remote',
            'Mostly remote',
            'Hybrid (about half and half)',
            'Mostly on-site',
            'Fully on-site',
            'Not applicable',
          ],
        },
        {
          id: 'compensation',
          title: 'What is your annual gross compensation?',
          type: 'single',
          guidance: 'In US dollars, before taxes, including bonuses. A rough conversion is fine.',
          options: [
            'Less than $20,000',
            '$20,000–$40,000',
            '$40,000–$60,000',
            '$60,000–$80,000',
            '$80,000–$100,000',
            '$100,000–$150,000',
            '$150,000–$200,000',
            '$200,000–$300,000',
            'More than $300,000',
            'Prefer not to say',
          ],
        },
        {
          id: 'employment_outlook',
          title: 'How do you feel about your employment prospects over the next 12 months?',
          type: 'single',
          options: [
            'Very optimistic',
            'Somewhat optimistic',
            'Neutral',
            'Somewhat pessimistic',
            'Very pessimistic',
            'Not sure',
          ],
        },
        {
          id: 'career_change',
          title: 'Are you considering a career outside of software development?',
          type: 'single',
          options: [
            'Yes, actively',
            'Yes, thinking about it',
            'No',
            'Not sure',
          ],
        },
        {
          id: 'career_change_details',
          title: 'Would you mind telling us what?',
          type: 'long',
          guidance: 'Only shown if you are considering a career outside of software development.',
          prompt: 'Optional: what field, and what is drawing you to it?',
          showIf: { id: 'career_change', anyOf: ['Yes, actively', 'Yes, thinking about it'] },
        },
      ],
    },
    {
      title: 'Final thoughts',
      description: 'The best insights often come from what developers say in their own words.',
      questions: [
        {
          id: 'biggest_challenge',
          title: 'What is the biggest challenge facing mobile developers today?',
          type: 'long',
          prompt: 'What do you wish the whole industry would fix?',
        },
        {
          id: 'survey_length',
          title: 'How did you find the length of this survey?',
          type: 'single',
          options: [
            'Too short',
            'About right',
            'Slightly too long',
            'Much too long',
          ],
        },
        {
          id: 'missing_topics',
          title: 'What important mobile topics did we miss?',
          type: 'long',
          prompt: 'Help shape the next edition.',
        },
        {
          id: 'notify_email',
          title: 'Want to know when the results are out?',
          type: 'email',
          guidance: 'Optional. Leave your email and we will only use it to send you the results.\nYour email is stored separately so your answers stay anonymous.',
          prompt: 'you@example.com',
        },
      ],
    },
  ],
};

function validate({ sections }: Survey) {
  const seen = new Map<string, Question>();
  const slugs = new Set<string>();
  const fail = (msg: string): never => { throw new Error(`survey/questions.ts: ${msg}`); };
  const check = (where: string, s?: ShowIf) => {
    if (!s) return;
    const target = seen.get(s.id) ?? fail(`${where} depends on "${s.id}", which is not an earlier question`);
    for (const o of s.anyOf) if (!target.options?.includes(o)) fail(`${where} depends on "${s.id}" = "${o}", which is not one of its options`);
  };
  for (const section of sections) {
    const slug = sectionSlug(section);
    if (!slug || slugs.has(slug)) fail(`section "${section.title}": its URL "/${slug}" is empty or taken by another section`);
    slugs.add(slug);
    check(`section "${section.title}"`, section.showIf);
    for (const q of section.questions) {
      if (seen.has(q.id)) fail(`duplicate id "${q.id}"`);
      const choice = q.type === 'single' || q.type === 'multi';
      if (choice !== Boolean(q.options?.length)) fail(`"${q.id}": options must be set for choice questions only`);
      if (q.max && q.type !== 'multi') fail(`"${q.id}": max only applies to multiple choice`);
      check(`"${q.id}"`, q.showIf);
      seen.set(q.id, q);
    }
  }
}

validate(survey);
