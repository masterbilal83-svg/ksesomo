export interface Dictionary {
  brand: {
    name: string;
    tagline: string;
    secondaryLine: string;
    promise: string;
  };
  nav: {
    explore: string;
    templates: string;
    pricing: string;
    studio: string;
    launchKit: string;
    signIn: string;
    getStarted: string;
    dashboard: string;
    languageLabel: string;
    themeToggle: string;
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    heroClaimPlaceholder: string;
    heroClaimCheck: string;
    heroClaimAvailable: string;
    heroClaimTaken: string;
    heroClaimInvalid: string;
    audiencesHeading: string;
    audiencesSubheading: string;
    capabilitiesHeading: string;
    capabilitiesSubheading: string;
    templatesHeading: string;
    templatesSubheading: string;
    dropsSpotlightHeading: string;
    dropsSpotlightSubheading: string;
    ctaBandHeading: string;
    ctaBandSubheading: string;
    ctaBandAction: string;
  };
  audiences: Array<{ title: string; description: string }>;
  capabilities: Array<{ index: string; title: string; description: string }>;
  blocks: {
    identity: string;
    socialLinks: string;
    featuredLinks: string;
    showcaseGrid: string;
    gallery: string;
    collections: string;
    currentDrop: string;
    status: string;
    countdown: string;
    contactCard: string;
    downloadCard: string;
    cvResume: string;
    services: string;
    embed: string;
    customText: string;
  };
  profile: {
    demoBanner: string;
    unlistedBanner: string;
    privateTitle: string;
    privateDesc: string;
    share: string;
    qrCode: string;
    copyLink: string;
    copied: string;
    downloadSvg: string;
    downloadPng: string;
    downloadVCard: string;
    downloadCv: string;
    reportProfile: string;
    createYourOwn: string;
    openDrop: string;
    backToProfile: string;
    rsvpHeading: string;
    rsvpSubmit: string;
    rsvpSuccess: string;
    countdownRemaining: string;
    countdownEnded: string;
    sharePreviewTitle: string;
    shareNote: string;
    reportReasonLabel: string;
    reportDetailsLabel: string;
    reportSubmit: string;
    reportSubmitted: string;
  };
  studio: {
    sidebarTitle: string;
    navOverview: string;
    navProfile: string;
    navCollections: string;
    navDrops: string;
    navAnalytics: string;
    navDomains: string;
    navBilling: string;
    navReferrals: string;
    navSettings: string;
    navAdmin: string;
    guestBanner: string;
    dbNoticeTitle: string;
    dbNoticeBody: string;
    saveDraft: string;
    publish: string;
    unpublish: string;
    undo: string;
    redo: string;
    resetTemplate: string;
    previewPhone: string;
    previewDesktop: string;
    templateSelector: string;
    themeTokens: string;
    accentColor: string;
    borderRadius: string;
    typography: string;
    addBlock: string;
    moveUp: string;
    moveDown: string;
    showBlock: string;
    hideBlock: string;
    removeBlock: string;
    visibilityLabel: string;
    visibilityPublic: string;
    visibilityUnlisted: string;
    visibilityPrivate: string;
    exploreOptIn: string;
    savedDraftStatus: string;
    publishedStatus: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    emailLabel: string;
    passwordLabel: string;
    usernameLabel: string;
    localeLabel: string;
    loginButton: string;
    registerButton: string;
    logoutButton: string;
    noAccount: string;
    hasAccount: string;
    dbRequiredError: string;
  };
  pricing: {
    heading: string;
    subheading: string;
    monthlyLabel: string;
    launchNotice: string;
    currentPlan: string;
    choosePlan: string;
    freeName: string;
    plusName: string;
    proName: string;
    perMonth: string;
    freeAction: string;
    futureTierAction: string;
    billingDisabledNote: string;
  };
  explore: {
    heading: string;
    subheading: string;
    allCategories: string;
    demoNote: string;
    emptyState: string;
  };
  analytics: {
    heading: string;
    subheading: string;
    views: string;
    uniqueVisitors: string;
    linkClicks: string;
    qrScans: string;
    emptyState: string;
    privacyNote: string;
  };
  common: {
    loading: string;
    cancel: string;
    close: string;
    save: string;
    delete: string;
    edit: string;
    notFoundTitle: string;
    notFoundDesc: string;
    backHome: string;
    setupRequired: string;
    errorGeneric: string;
  };
  footer: {
    privacy: string;
    terms: string;
    contentPolicy: string;
    launchKit: string;
    copyright: string;
  };
}

export const enDictionary: Dictionary = {
  brand: {
    name: 'FRAMEKIT',
    tagline: 'YOUR SPACE. YOUR STORY. ONE LINK.',
    secondaryLine: 'A personal website that moves with you.',
    promise: 'One link. Your whole digital world.',
  },
  nav: {
    explore: 'Explore',
    templates: 'Templates',
    pricing: 'Pricing',
    studio: 'Studio',
    launchKit: 'Launch Kit',
    signIn: 'Sign in',
    getStarted: 'Create your page',
    dashboard: 'Dashboard',
    languageLabel: 'العربية',
    themeToggle: 'Toggle color theme',
  },
  home: {
    heroEyebrow: 'Personal Web Identity Platform',
    heroTitle: 'Your space. Your story. One link.',
    heroSubtitle:
      'Build a fast, bilingual mini-website for your social bio. Combine links, visual showcases, standalone Drops, contact cards, and privacy-aware analytics in one calm workspace.',
    heroPrimaryCta: 'Open Page Studio',
    heroSecondaryCta: 'View Sample Profile',
    heroClaimPlaceholder: 'username',
    heroClaimCheck: 'Check handle',
    heroClaimAvailable: 'Available format — reserve by creating an account.',
    heroClaimTaken: 'Reserved or already claimed.',
    heroClaimInvalid: 'Use 3–30 lowercase letters, numbers, hyphens, or underscores.',
    audiencesHeading: 'Built for distinct digital identities',
    audiencesSubheading:
      'One modular system tailored for creators, gamers, students, professionals, artists, and independent studios.',
    capabilitiesHeading: 'Beyond a basic list of links',
    capabilitiesSubheading:
      'Every profile combines clean editorial design with modular blocks and standalone Drops.',
    templatesHeading: 'Eight distinct starter templates',
    templatesSubheading:
      'Switch layouts anytime without losing your links, blocks, or bilingual copy.',
    dropsSpotlightHeading: 'Standalone mini-pages called Drops',
    dropsSpotlightSubheading:
      'Launch a project announcement, meetup brief, or photo collection at its own clean URL without cluttering your main bio.',
    ctaBandHeading: 'Ready to structure your digital presence?',
    ctaBandSubheading:
      'Draft your page in the studio right now, or connect Netlify Database (PostgreSQL) to publish and manage live accounts.',
    ctaBandAction: 'Start in Studio',
  },
  audiences: [
    {
      title: 'Creators & Directors',
      description: 'Social hubs, featured video embeds, press kits, and campaign Drops.',
    },
    {
      title: 'Gamers & Streamers',
      description: 'Stream schedules, hardware setups, team links, and community channels.',
    },
    {
      title: 'Students & Researchers',
      description: 'School-safe portfolios, academic projects, achievements, and readable CVs.',
    },
    {
      title: 'Professionals',
      description: 'Selected work, downloadable vCard contact details, and booking links.',
    },
    {
      title: 'Artists & Photographers',
      description: 'High-contrast galleries, curated collections, and exhibition notes.',
    },
    {
      title: 'Small Businesses',
      description: 'Service summaries, store hours, coarse city text, and catalog Drops.',
    },
  ],
  capabilities: [
    {
      index: '01.',
      title: 'Modular Identity Studio',
      description:
        'Arrange 15 block types with instant phone and desktop preview, draft/publish separation, and Arabic RTL or English LTR support.',
    },
    {
      index: '02.',
      title: 'Standalone Drops',
      description:
        'Publish focused mini-pages under your username for launches, portfolios, events, or downloadable resources.',
    },
    {
      index: '03.',
      title: 'QR, vCard & Safe Sharing',
      description:
        'Export crisp SVG and PNG QR codes, shareable metadata cards, and opt-in downloadable contact cards.',
    },
    {
      index: '04.',
      title: 'Privacy-Aware Analytics',
      description:
        'Measure daily views, unique visitor estimates, and block clicks without invasive tracking or fabricated numbers.',
    },
  ],
  blocks: {
    identity: 'Identity',
    socialLinks: 'Social Links',
    featuredLinks: 'Featured Links',
    showcaseGrid: 'Showcase Grid',
    gallery: 'Photo Gallery',
    collections: 'Collections',
    currentDrop: 'Current Drop',
    status: 'Owner Status',
    countdown: 'Countdown',
    contactCard: 'Contact Card',
    downloadCard: 'Download vCard',
    cvResume: 'CV / Resume',
    services: 'Services',
    embed: 'Safe Media Embed',
    customText: 'Editorial Note',
  },
  profile: {
    demoBanner: 'Template Showcase · Demonstration profile data',
    unlistedBanner: 'Unlisted page · Accessible via direct link only',
    privateTitle: 'This profile is private',
    privateDesc: 'The owner has chosen to keep this FRAMEKIT page unpublished.',
    share: 'Share',
    qrCode: 'QR Code',
    copyLink: 'Copy link',
    copied: 'Copied',
    downloadSvg: 'Download SVG',
    downloadPng: 'Download PNG',
    downloadVCard: 'Save Contact (.vcf)',
    downloadCv: 'View Published CV',
    reportProfile: 'Report page',
    createYourOwn: 'Create your own FRAMEKIT',
    openDrop: 'Open Drop',
    backToProfile: 'Back to profile',
    rsvpHeading: 'Register interest',
    rsvpSubmit: 'Send response',
    rsvpSuccess: 'Your response was recorded.',
    countdownRemaining: 'Time remaining',
    countdownEnded: 'Event started or window closed',
    sharePreviewTitle: 'Share preview card',
    shareNote: 'Link preview rendering depends on each external app.',
    reportReasonLabel: 'Reason',
    reportDetailsLabel: 'Additional context (optional)',
    reportSubmit: 'Submit report',
    reportSubmitted: 'Report received for review.',
  },
  studio: {
    sidebarTitle: 'Workspace',
    navOverview: 'Overview',
    navProfile: 'My Page',
    navCollections: 'Collections',
    navDrops: 'Drops',
    navAnalytics: 'Analytics',
    navDomains: 'Custom Domains',
    navBilling: 'Plans & Quotas',
    navReferrals: 'Referrals',
    navSettings: 'Account & Privacy',
    navAdmin: 'Admin Console',
    guestBanner:
      'Preview Draft Mode — You can design and preview freely here. Publishing to a live URL requires signing in with a connected PostgreSQL database.',
    dbNoticeTitle: 'PostgreSQL Persistence Status',
    dbNoticeBody:
      'NETLIFY_DATABASE_URL / DATABASE_URL is not configured in this environment. Live saves, publishing, and account login stay disabled until PostgreSQL is connected.',
    saveDraft: 'Save Draft',
    publish: 'Publish',
    unpublish: 'Unpublish',
    undo: 'Undo',
    redo: 'Redo',
    resetTemplate: 'Reset Template',
    previewPhone: 'Phone',
    previewDesktop: 'Desktop',
    templateSelector: 'Template Family',
    themeTokens: 'Theme Tokens',
    accentColor: 'Accent Color',
    borderRadius: 'Corner Radius',
    typography: 'Typography',
    addBlock: 'Add Block',
    moveUp: 'Move up',
    moveDown: 'Move down',
    showBlock: 'Show block',
    hideBlock: 'Hide block',
    removeBlock: 'Remove block',
    visibilityLabel: 'Visibility',
    visibilityPublic: 'Public',
    visibilityUnlisted: 'Unlisted',
    visibilityPrivate: 'Private',
    exploreOptIn: 'List in Explore Gallery',
    savedDraftStatus: 'Draft updated locally',
    publishedStatus: 'Published',
  },
  auth: {
    loginTitle: 'Sign in to FRAMEKIT',
    loginSubtitle: 'Manage your public identity page, Drops, and analytics.',
    registerTitle: 'Create your FRAMEKIT account',
    registerSubtitle: 'Claim a unique handle and build your bilingual mini-website.',
    emailLabel: 'Email address',
    passwordLabel: 'Password (min. 10 characters)',
    usernameLabel: 'Username handle',
    localeLabel: 'Preferred interface language',
    loginButton: 'Sign in',
    registerButton: 'Create account',
    logoutButton: 'Sign out',
    noAccount: 'Need an account?',
    hasAccount: 'Already have an account?',
    dbRequiredError:
      'PostgreSQL database connection required. Provision Netlify Database (or set DATABASE_URL) and run migrations to enable live accounts.',
  },
  pricing: {
    heading: 'Transparent plans, built for real utility',
    subheading:
      'Start with everything needed to publish a clean personal link page, collections, and Drops.',
    monthlyLabel: 'Launch Edition · Free Core Access Active',
    launchNotice:
      'Real payment checkout is intentionally disabled in this launch release. Accounts start on the Free plan while Plus and Pro represent planned future tiers.',
    currentPlan: 'Current',
    choosePlan: 'Planned tier',
    freeName: 'Free',
    plusName: 'Plus',
    proName: 'Pro',
    perMonth: '/ month',
    freeAction: 'Start in Studio',
    futureTierAction: 'Coming soon (Billing disabled)',
    billingDisabledNote: 'Online subscription checkout is disabled in this launch version.',
  },
  explore: {
    heading: 'Explore Showcase',
    subheading:
      'Opt-in public pages and template demonstrations built with FRAMEKIT.',
    allCategories: 'All',
    demoNote:
      'Showing curated template demonstrations while live PostgreSQL discovery is unconfigured.',
    emptyState: 'No public opted-in profiles match this category yet.',
  },
  analytics: {
    heading: 'Privacy-Aware Analytics',
    subheading:
      'Aggregate daily page views, unique visitor estimates, and outbound block clicks.',
    views: 'Page Views',
    uniqueVisitors: 'Unique Visitors',
    linkClicks: 'Link Clicks',
    qrScans: 'QR Scans',
    emptyState:
      'No real visits recorded yet. Analytics populate after your published page receives genuine traffic.',
    privacyNote:
      'Visitor counts use rotating daily hashes without storing raw IP addresses or cross-site tracking cookies.',
  },
  common: {
    loading: 'Loading...',
    cancel: 'Cancel',
    close: 'Close',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    notFoundTitle: 'Page not found',
    notFoundDesc: 'The requested profile, Drop, or route does not exist or is currently private.',
    backHome: 'Return home',
    setupRequired: 'External setup required',
    errorGeneric: 'Something went wrong. Please verify your input and try again.',
  },
  footer: {
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    contentPolicy: 'Content & Safety',
    launchKit: 'Launch Kit',
    copyright: 'FRAMEKIT · Global Personal Web Identity Platform',
  },
};
