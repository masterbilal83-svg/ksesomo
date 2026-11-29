import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PLANS = [
  {
    code: 'FREE',
    nameEn: 'Free',
    nameAr: 'مجاني',
    descriptionEn: 'Everything needed to publish one personal link page, collections, and starter Drops.',
    descriptionAr: 'كل ما تحتاجه لنشر صفحة رابط شخصي واحدة ومجموعات وصفحات Drop مبدئية.',
    priceMinor: 0,
    currency: 'USD',
    billingInterval: 'MONTH',
    quotasJson: {
      maxProfiles: 1,
      maxBlocks: 8,
      maxDrops: 2,
      maxMediaBytes: 25 * 1024 * 1024,
      customDomainAllowed: false,
      removeBrandingAllowed: false,
      analyticsLevel: 'basic',
    },
  },
  {
    code: 'PLUS',
    nameEn: 'Plus',
    nameAr: 'بلس',
    descriptionEn: 'Expanded modular blocks, 15 Drops, premium themes, and branding removal.',
    descriptionAr: 'وحدات موسعة، حتى ١٥ صفحة Drop، قوالب مميزة، وإزالة علامة FRAMEKIT.',
    priceMinor: 399,
    currency: 'USD',
    billingInterval: 'MONTH',
    quotasJson: {
      maxProfiles: 2,
      maxBlocks: 24,
      maxDrops: 15,
      maxMediaBytes: 250 * 1024 * 1024,
      customDomainAllowed: false,
      removeBrandingAllowed: true,
      analyticsLevel: 'enhanced',
    },
  },
  {
    code: 'PRO',
    nameEn: 'Pro',
    nameAr: 'برو',
    descriptionEn: 'Custom domain connection, up to 5 profile variants, and high media quota.',
    descriptionAr: 'ربط نطاق مخصص، حتى ٥ صفحات هوية، ومساحة وسائط موسعة.',
    priceMinor: 799,
    currency: 'USD',
    billingInterval: 'MONTH',
    quotasJson: {
      maxProfiles: 5,
      maxBlocks: 60,
      maxDrops: 60,
      maxMediaBytes: 1024 * 1024 * 1024,
      customDomainAllowed: true,
      removeBrandingAllowed: true,
      analyticsLevel: 'advanced',
    },
  },
];

const THEMES = [
  {
    slug: 'minimal-personal',
    nameEn: 'Minimal Personal',
    nameAr: 'شخصي بسيط',
    category: 'personal',
    isPremium: false,
    minPlanCode: 'FREE',
    tokensJson: {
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
    category: 'creator',
    isPremium: false,
    minPlanCode: 'FREE',
    tokensJson: {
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
    category: 'gamer',
    isPremium: false,
    minPlanCode: 'FREE',
    tokensJson: {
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
    category: 'professional',
    isPremium: false,
    minPlanCode: 'FREE',
    tokensJson: {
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
    category: 'student',
    isPremium: false,
    minPlanCode: 'FREE',
    tokensJson: {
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
    category: 'artist',
    isPremium: true,
    minPlanCode: 'PLUS',
    tokensJson: {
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
    category: 'business',
    isPremium: true,
    minPlanCode: 'PLUS',
    tokensJson: {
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
    category: 'editorial',
    isPremium: true,
    minPlanCode: 'PRO',
    tokensJson: {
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

async function main() {
  for (const plan of PLANS) {
    await prisma.plan.upsert({
      where: { code: plan.code },
      update: {
        nameEn: plan.nameEn,
        nameAr: plan.nameAr,
        descriptionEn: plan.descriptionEn,
        descriptionAr: plan.descriptionAr,
        priceMinor: plan.priceMinor,
        currency: plan.currency,
        billingInterval: plan.billingInterval,
        quotasJson: plan.quotasJson,
        isActive: true,
      },
      create: plan,
    });
  }

  for (const theme of THEMES) {
    await prisma.theme.upsert({
      where: { slug: theme.slug },
      update: {
        nameEn: theme.nameEn,
        nameAr: theme.nameAr,
        category: theme.category,
        isPremium: theme.isPremium,
        minPlanCode: theme.minPlanCode,
        tokensJson: theme.tokensJson,
        isActive: true,
      },
      create: theme,
    });
  }

  console.log('Seeded FRAMEKIT PostgreSQL plans and template themes (zero fake users or analytics).');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
