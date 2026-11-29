export type TemplateSlug =
  | 'minimal-personal'
  | 'creator-influencer'
  | 'gamer-streamer'
  | 'professional-cv'
  | 'student-portfolio'
  | 'artist-photographer'
  | 'small-business'
  | 'editorial-magazine';

export type BlockType =
  | 'identity'
  | 'socialLinks'
  | 'featuredLinks'
  | 'showcaseGrid'
  | 'gallery'
  | 'collections'
  | 'currentDrop'
  | 'status'
  | 'countdown'
  | 'contactCard'
  | 'downloadCard'
  | 'cvResume'
  | 'services'
  | 'embed'
  | 'customText';

export interface ThemeTokens {
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  accent: string;
  border: string;
  radius: string;
  fontDisplay: 'plus-jakarta' | 'outfit' | 'bricolage' | 'manrope' | 'cormorant';
}

export interface TemplateDefinition {
  slug: TemplateSlug;
  nameEn: string;
  nameAr: string;
  audienceEn: string;
  audienceAr: string;
  category: string;
  minPlanCode: 'FREE' | 'PLUS' | 'PRO';
  tokens: ThemeTokens;
  previewImage: string;
}

export interface ModularBlock {
  id: string;
  type: BlockType;
  visible: boolean;
  titleEn: string;
  titleAr: string;
  variant: 'default' | 'compact' | 'editorial';
  config: Record<string, unknown>;
}

export interface DemoDrop {
  slug: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  coverUrl: string;
  startsAt?: string;
  endsAt?: string;
  rsvpEnabled: boolean;
  blocks: ModularBlock[];
}

export interface ProfilePayload {
  username: string;
  isDemoShowcase: boolean;
  visibility: 'PUBLIC' | 'UNLISTED' | 'PRIVATE';
  exploreCategory: string;
  templateSlug: TemplateSlug;
  hideBranding: boolean;
  tokens: ThemeTokens;
  displayNameEn: string;
  displayNameAr: string;
  headlineEn: string;
  headlineAr: string;
  bioEn: string;
  bioAr: string;
  coarseLocationEn: string;
  coarseLocationAr: string;
  avatarUrl: string;
  blocks: ModularBlock[];
  drops: DemoDrop[];
}

export const TEMPLATE_FAMILIES: TemplateDefinition[] = [
  {
    slug: 'minimal-personal',
    nameEn: 'Minimal Personal',
    nameAr: 'شخصي بسيط',
    audienceEn: 'Personal identity & clean bio links',
    audienceAr: 'هوية شخصية وروابط واضحة',
    category: 'personal',
    minPlanCode: 'FREE',
    previewImage: '/images/framekit_hero_studio.jpg',
    tokens: {
      background: '#FAFAFB',
      surface: '#FFFFFF',
      text: '#0F172A',
      mutedText: '#475569',
      accent: '#4F46E5',
      border: '#E2E8F0',
      radius: '12px',
      fontDisplay: 'plus-jakarta',
    },
  },
  {
    slug: 'creator-influencer',
    nameEn: 'Creator Studio',
    nameAr: 'استوديو المبدعين',
    audienceEn: 'Creators, filmmakers & storytellers',
    audienceAr: 'صناع المحتوى والمخرجون',
    category: 'creator',
    minPlanCode: 'FREE',
    previewImage: '/images/template_creator_cover.jpg',
    tokens: {
      background: '#F4F4F5',
      surface: '#FFFFFF',
      text: '#18181B',
      mutedText: '#52525B',
      accent: '#4338CA',
      border: '#E4E4E7',
      radius: '16px',
      fontDisplay: 'outfit',
    },
  },
  {
    slug: 'gamer-streamer',
    nameEn: 'Graphite Rig',
    nameAr: 'منصة الألعاب',
    audienceEn: 'Gamers, streamers & esports rosters',
    audienceAr: 'اللاعبون والستريمرز والفرق',
    category: 'gamer',
    minPlanCode: 'FREE',
    previewImage: '/images/template_gamer_setup.jpg',
    tokens: {
      background: '#09090B',
      surface: '#111115',
      text: '#F4F4F5',
      mutedText: '#A1A1AA',
      accent: '#6366F1',
      border: '#27272A',
      radius: '10px',
      fontDisplay: 'bricolage',
    },
  },
  {
    slug: 'professional-cv',
    nameEn: 'Executive Dossier',
    nameAr: 'ملف مهني',
    audienceEn: 'Consultants, engineers & founders',
    audienceAr: 'الاستشاريون والمهندسون',
    category: 'professional',
    minPlanCode: 'FREE',
    previewImage: '/images/framekit_hero_studio.jpg',
    tokens: {
      background: '#F8FAFC',
      surface: '#FFFFFF',
      text: '#0F172A',
      mutedText: '#475569',
      accent: '#1E293B',
      border: '#CBD5E1',
      radius: '8px',
      fontDisplay: 'manrope',
    },
  },
  {
    slug: 'student-portfolio',
    nameEn: 'Academic Folio',
    nameAr: 'ملف طالب',
    audienceEn: 'Students, fellows & researchers',
    audienceAr: 'الطلاب والباحثون',
    category: 'student',
    minPlanCode: 'FREE',
    previewImage: '/images/template_creator_cover.jpg',
    tokens: {
      background: '#FFFFFF',
      surface: '#F8FAFC',
      text: '#0F172A',
      mutedText: '#64748B',
      accent: '#4F46E5',
      border: '#E2E8F0',
      radius: '12px',
      fontDisplay: 'plus-jakarta',
    },
  },
  {
    slug: 'artist-photographer',
    nameEn: 'Monograph Gallery',
    nameAr: 'معرض فني',
    audienceEn: 'Photographers, architects & visual artists',
    audienceAr: 'المصورون والفنانون البصريون',
    category: 'artist',
    minPlanCode: 'PLUS',
    previewImage: '/images/template_photographer_monograph.jpg',
    tokens: {
      background: '#0A0A0A',
      surface: '#141414',
      text: '#FAFAFA',
      mutedText: '#A3A3A3',
      accent: '#E4E4E7',
      border: '#262626',
      radius: '4px',
      fontDisplay: 'cormorant',
    },
  },
  {
    slug: 'small-business',
    nameEn: 'Studio Storefront',
    nameAr: 'واجهة أعمال',
    audienceEn: 'Independent studios & local businesses',
    audienceAr: 'الاستوديوهات والأعمال المحلية',
    category: 'business',
    minPlanCode: 'PLUS',
    previewImage: '/images/template_creator_cover.jpg',
    tokens: {
      background: '#F8FAFC',
      surface: '#FFFFFF',
      text: '#0F172A',
      mutedText: '#475569',
      accent: '#3730A3',
      border: '#E2E8F0',
      radius: '12px',
      fontDisplay: 'manrope',
    },
  },
  {
    slug: 'editorial-magazine',
    nameEn: 'Broadsheet Editorial',
    nameAr: 'مجلة تحريرية',
    audienceEn: 'Writers, publications & creative directors',
    audienceAr: 'الكتّاب والمديرون الإبداعيون',
    category: 'editorial',
    minPlanCode: 'PRO',
    previewImage: '/images/template_photographer_monograph.jpg',
    tokens: {
      background: '#F9F9F8',
      surface: '#FFFFFF',
      text: '#111827',
      mutedText: '#4B5563',
      accent: '#4F46E5',
      border: '#D1D5DB',
      radius: '2px',
      fontDisplay: 'cormorant',
    },
  },
];

export const DEMO_PROFILES: Record<string, ProfilePayload> = {
  samira: {
    username: 'samira',
    isDemoShowcase: true,
    visibility: 'PUBLIC',
    exploreCategory: 'creator',
    templateSlug: 'creator-influencer',
    hideBranding: false,
    tokens: TEMPLATE_FAMILIES[1].tokens,
    displayNameEn: 'Samira Al-Mansoor',
    displayNameAr: 'سميرة المنصور',
    headlineEn: 'Creative Director & Visual Storyteller',
    headlineAr: 'مديرة إبداعية ومخرجة بصرية',
    bioEn:
      'Building tactile brand identities, editorial short films, and bilingual design systems between Amman and London.',
    bioAr:
      'أصمم الهويات البصرية والأفلام التحريرية القصيرة والأنظمة التصميمية ثنائية اللغة بين عمّان ولندن.',
    coarseLocationEn: 'Amman · London',
    coarseLocationAr: 'عمّان · لندن',
    avatarUrl: '/images/demo_avatar_samira.jpg',
    blocks: [
      {
        id: 'blk-status',
        type: 'status',
        visible: true,
        titleEn: 'Current Focus',
        titleAr: 'التركيز الحالي',
        variant: 'compact',
        config: {
          textEn: 'Reviewing Q4 editorial direction commissions & Summer Monograph Drop',
          textAr: 'مراجعة مشاريع التوجيه الإبداعي للربع الرابع وإطلاق الإصدار الصيفي',
        },
      },
      {
        id: 'blk-drop',
        type: 'currentDrop',
        visible: true,
        titleEn: 'Current Drop',
        titleAr: 'الإصدار الحالي',
        variant: 'editorial',
        config: {
          dropSlug: 'summer-project',
          labelEn: 'Summer Project 2026 — Monograph & Exhibition Notes',
          labelAr: 'مشروع صيف ٢٠٢٦ — الكتيب وملاحظات المعرض',
          summaryEn: 'Behind-the-scenes photography, typography notes, and exhibition RSVP.',
          summaryAr: 'صور كواليس العمل وملاحظات الخطوط ونموذج تسجيل الاهتمام بالمعرض.',
        },
      },
      {
        id: 'blk-social',
        type: 'socialLinks',
        visible: true,
        titleEn: 'Channels',
        titleAr: 'القنوات الرسمية',
        variant: 'default',
        config: {
          items: [
            { platform: 'instagram', label: 'Instagram', url: 'https://instagram.com' },
            { platform: 'youtube', label: 'YouTube', url: 'https://youtube.com' },
            { platform: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com' },
            { platform: 'website', label: 'Studio Journal', url: 'https://example.com' },
          ],
        },
      },
      {
        id: 'blk-featured',
        type: 'featuredLinks',
        visible: true,
        titleEn: 'Featured Links',
        titleAr: 'روابط مميزة',
        variant: 'default',
        config: {
          items: [
            {
              titleEn: '2026 Brand Identity Reel',
              titleAr: 'عرض الهويات البصرية ٢٠٢٦',
              subtitleEn: '4 min architectural & editorial reel',
              subtitleAr: 'عرض مدته ٤ دقائق للأعمال التحريرية',
              url: 'https://vimeo.com',
            },
            {
              titleEn: 'Book a 30-Min Creative Review',
              titleAr: 'احجز مراجعة إبداعية (٣٠ دقيقة)',
              subtitleEn: 'External scheduling link',
              subtitleAr: 'رابط جدولة خارجي',
              url: 'https://example.com/book',
            },
          ],
        },
      },
      {
        id: 'blk-showcase',
        type: 'showcaseGrid',
        visible: true,
        titleEn: 'Selected Showcase',
        titleAr: 'أعمال مختارة',
        variant: 'default',
        config: {
          items: [
            {
              titleEn: 'Travertine Stillness',
              titleAr: 'سكون الحجر الجيري',
              category: 'Art Direction',
              imageUrl: '/images/template_creator_cover.jpg',
              url: 'https://example.com/work-1',
            },
            {
              titleEn: 'Concrete Arches Study',
              titleAr: 'دراسة الأقواس الخرسانية',
              category: 'Documentary',
              imageUrl: '/images/template_photographer_monograph.jpg',
              url: 'https://example.com/work-2',
            },
          ],
        },
      },
      {
        id: 'blk-collections',
        type: 'collections',
        visible: true,
        titleEn: 'Curated Collections',
        titleAr: 'مجموعات منتقاة',
        variant: 'default',
        config: {
          collections: [
            {
              titleEn: 'Field Gear & Lenses',
              titleAr: 'العدسات ومعدات التصوير',
              items: [
                { title: '50mm f/3.5 Medium Format Prime', url: 'https://example.com/lens' },
                { title: 'Linen Archival Sketchbook', url: 'https://example.com/sketchbook' },
              ],
            },
          ],
        },
      },
      {
        id: 'blk-countdown',
        type: 'countdown',
        visible: true,
        titleEn: 'Exhibition Opening',
        titleAr: 'افتتاح المعرض',
        variant: 'default',
        config: {
          labelEn: 'Amman Monograph Preview',
          labelAr: 'معرض الكتيب في عمّان',
          targetIso: '2026-12-20T18:00:00Z',
          timezoneLabel: 'UTC',
        },
      },
      {
        id: 'blk-services',
        type: 'services',
        visible: true,
        titleEn: 'Advisory & Services',
        titleAr: 'الخدمات والاستشارات',
        variant: 'default',
        config: {
          items: [
            {
              titleEn: 'Bilingual Visual Identity System',
              titleAr: 'تصميم نظام هوية ثنائي اللغة',
              summaryEn: 'Typography pairing, art direction, and launch templates.',
              summaryAr: 'تنسيق الخطوط والتوجيه الفني وقوالب الإطلاق.',
              actionUrl: 'https://example.com/inquire',
            },
          ],
        },
      },
      {
        id: 'blk-contact',
        type: 'contactCard',
        visible: true,
        titleEn: 'Public Contact Card',
        titleAr: 'بطاقة التواصل العامة',
        variant: 'default',
        config: {
          email: 'studio@samira-demo.example',
          website: 'https://example.com',
          includeVCard: true,
        },
      },
      {
        id: 'blk-cv',
        type: 'cvResume',
        visible: true,
        titleEn: 'Published Press & CV Sheet',
        titleAr: 'السيرة المهنية المنشورة',
        variant: 'compact',
        config: {
          labelEn: '2026 Creative Direction Dossier (Summary)',
          labelAr: 'ملف التوجيه الإبداعي ٢٠٢٦',
          highlights: ['12+ Bilingual Brand Systems', 'Monograph Film Direction'],
        },
      },
      {
        id: 'blk-text',
        type: 'customText',
        visible: true,
        titleEn: 'Editorial Note',
        titleAr: 'ملاحظة تحريرية',
        variant: 'editorial',
        config: {
          bodyEn:
            'This demonstration profile illustrates how FRAMEKIT unifies links, visual galleries, Drops, and contact tools cleanly.',
          bodyAr:
            'توضح هذه الصفحة التجريبية كيف يجمع FRAMEKIT الروابط والمعارض وصفحات Drops وأدوات التواصل في تصميم واحد.',
        },
      },
    ],
    drops: [
      {
        slug: 'summer-project',
        titleEn: 'Summer Project 2026 — Architectural Monograph',
        titleAr: 'مشروع صيف ٢٠٢٦ — الكتيب المعماري',
        summaryEn:
          'A limited visual monograph studying daylight geometry, tactile paper, and bilingual typography.',
        summaryAr:
          'إصدار بصري محدود يدرس هندسة ضوء النهار والورق الملمسي والخطوط العربية والإنجليزية.',
        coverUrl: '/images/template_photographer_monograph.jpg',
        startsAt: '2026-12-01T09:00:00Z',
        endsAt: '2026-12-20T18:00:00Z',
        rsvpEnabled: true,
        blocks: [
          {
            id: 'drop-blk-1',
            type: 'customText',
            visible: true,
            titleEn: 'Project Brief',
            titleAr: 'نبذة المشروع',
            variant: 'editorial',
            config: {
              bodyEn:
                'Photographed on medium format across concrete courtyards. Full exhibition plates and essay notes will be released at the opening.',
              bodyAr:
                'تم تصوير السلسلة بالكاميرا المتوسطة عبر ساحات خرسانية، وسيتم إتاحة اللوحات والمقالات الكاملة عند الافتتاح.',
            },
          },
          {
            id: 'drop-blk-2',
            type: 'gallery',
            visible: true,
            titleEn: 'Selected Plates',
            titleAr: 'لوحات مختارة',
            variant: 'default',
            config: {
              items: [
                {
                  imageUrl: '/images/template_photographer_monograph.jpg',
                  alt: 'Concrete arches geometric shadows',
                  captionEn: 'Plate 01 · Morning Shadow Geometry',
                  captionAr: 'لوحة ٠١ · هندسة الظل الصباحي',
                },
                {
                  imageUrl: '/images/template_creator_cover.jpg',
                  alt: 'Medium format lens and linen sketchbook',
                  captionEn: 'Plate 02 · Field Equipment & Paper Study',
                  captionAr: 'لوحة ٠٢ · معدات التصوير ودراسة الورق',
                },
              ],
            },
          },
        ],
      },
    ],
  },
  tariq: {
    username: 'tariq',
    isDemoShowcase: true,
    visibility: 'PUBLIC',
    exploreCategory: 'gamer',
    templateSlug: 'gamer-streamer',
    hideBranding: false,
    tokens: TEMPLATE_FAMILIES[2].tokens,
    displayNameEn: 'Tariq Haddad',
    displayNameAr: 'طارق حداد',
    headlineEn: 'Competitive FPS Caster & Hardware Reviewer',
    headlineAr: 'معلق رياضات إلكترونية ومراجع عتاد',
    bioEn: 'Weekly tournament broadcasts, keyboard acoustics tests, and team scrim schedules.',
    bioAr: 'بثوث بطولات أسبوعية، اختبارات لوحات المفاتيح الميكانيكية، وجدول المنافسات.',
    coarseLocationEn: 'Riyadh',
    coarseLocationAr: 'الرياض',
    avatarUrl: '/images/template_gamer_setup.jpg',
    blocks: [
      {
        id: 'tariq-status',
        type: 'status',
        visible: true,
        titleEn: 'Broadcast Schedule',
        titleAr: 'جدول البث',
        variant: 'compact',
        config: {
          textEn: 'Thursdays & Saturdays · 20:00 AST',
          textAr: 'الخميس والسبت · ٨:٠٠ مساءً بتوقيت السعودية',
        },
      },
      {
        id: 'tariq-links',
        type: 'socialLinks',
        visible: true,
        titleEn: 'Streams & Community',
        titleAr: 'البث والمجتمع',
        variant: 'default',
        config: {
          items: [
            { platform: 'twitch', label: 'Twitch', url: 'https://twitch.tv' },
            { platform: 'youtube', label: 'YouTube VODs', url: 'https://youtube.com' },
            { platform: 'discord', label: 'Discord Server', url: 'https://discord.com' },
          ],
        },
      },
      {
        id: 'tariq-showcase',
        type: 'showcaseGrid',
        visible: true,
        titleEn: 'Desk & Audio Rig',
        titleAr: 'مواصفات العتاد',
        variant: 'default',
        config: {
          items: [
            {
              titleEn: 'Custom Graphite TKL & Broadcast Mic',
              titleAr: 'لوحة المفاتيح المخصصة والميكروفون',
              category: 'Hardware',
              imageUrl: '/images/template_gamer_setup.jpg',
              url: 'https://example.com/rig',
            },
          ],
        },
      },
    ],
    drops: [],
  },
  nadia: {
    username: 'nadia',
    isDemoShowcase: true,
    visibility: 'PUBLIC',
    exploreCategory: 'artist',
    templateSlug: 'artist-photographer',
    hideBranding: false,
    tokens: TEMPLATE_FAMILIES[5].tokens,
    displayNameEn: 'Nadia Karim',
    displayNameAr: 'نادية كريم',
    headlineEn: 'Architectural Photographer',
    headlineAr: 'مصورة معمارية',
    bioEn: 'Monochrome concrete studies and exhibition monographs.',
    bioAr: 'دراسات معمارية بالأبيض والأسود وكتيبات معارض.',
    coarseLocationEn: 'Cairo · Berlin',
    coarseLocationAr: 'القاهرة · برلين',
    avatarUrl: '/images/template_photographer_monograph.jpg',
    blocks: [
      {
        id: 'nadia-gallery',
        type: 'gallery',
        visible: true,
        titleEn: 'Exhibition Series',
        titleAr: 'سلسلة المعرض',
        variant: 'editorial',
        config: {
          items: [
            {
              imageUrl: '/images/template_photographer_monograph.jpg',
              alt: 'Concrete museum arches',
              captionEn: 'Shadow Corridor IV',
              captionAr: 'ممر الظل ٤',
            },
          ],
        },
      },
      {
        id: 'nadia-links',
        type: 'socialLinks',
        visible: true,
        titleEn: 'Links',
        titleAr: 'روابط',
        variant: 'default',
        config: {
          items: [
            { platform: 'instagram', label: 'Instagram', url: 'https://instagram.com' },
            { platform: 'website', label: 'Print Archive', url: 'https://example.com' },
          ],
        },
      },
    ],
    drops: [],
  },
};

export function createDefaultProfileDraft(templateSlug: TemplateSlug = 'minimal-personal'): ProfilePayload {
  const tpl = TEMPLATE_FAMILIES.find((t) => t.slug === templateSlug) ?? TEMPLATE_FAMILIES[0];
  return {
    username: 'samira',
    isDemoShowcase: true,
    visibility: 'PUBLIC',
    exploreCategory: tpl.category,
    templateSlug: tpl.slug,
    hideBranding: false,
    tokens: { ...tpl.tokens },
    displayNameEn: 'Samira Al-Mansoor',
    displayNameAr: 'سميرة المنصور',
    headlineEn: 'Creative Director & Visual Storyteller',
    headlineAr: 'مديرة إبداعية ومخرجة بصرية',
    bioEn: 'Building editorial visual systems, short films, and bilingual web experiences.',
    bioAr: 'أصمم الأنظمة البصرية التحريرية والأفلام القصيرة والتجارب الرقمية ثنائية اللغة.',
    coarseLocationEn: 'Amman · London',
    coarseLocationAr: 'عمّان · لندن',
    avatarUrl: '/images/demo_avatar_samira.jpg',
    blocks: JSON.parse(JSON.stringify(DEMO_PROFILES.samira.blocks)) as ModularBlock[],
    drops: JSON.parse(JSON.stringify(DEMO_PROFILES.samira.drops)) as DemoDrop[],
  };
}
