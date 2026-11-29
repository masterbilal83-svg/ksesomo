export type PlanCode = 'FREE' | 'PLUS' | 'PRO';

export interface PlanQuotas {
  maxProfiles: number;
  maxBlocks: number;
  maxDrops: number;
  maxMediaBytes: number;
  customDomainAllowed: boolean;
  removeBrandingAllowed: boolean;
  analyticsLevel: 'basic' | 'enhanced' | 'advanced';
}

export interface PlanDefinition {
  code: PlanCode;
  nameEn: string;
  nameAr: string;
  priceMinor: number;
  currency: 'USD';
  billingInterval: 'MONTH';
  quotas: PlanQuotas;
}

export const PLAN_CATALOG: Record<PlanCode, PlanDefinition> = {
  FREE: {
    code: 'FREE',
    nameEn: 'Free',
    nameAr: 'مجاني',
    priceMinor: 0,
    currency: 'USD',
    billingInterval: 'MONTH',
    quotas: {
      maxProfiles: 1,
      maxBlocks: 8,
      maxDrops: 2,
      maxMediaBytes: 25 * 1024 * 1024,
      customDomainAllowed: false,
      removeBrandingAllowed: false,
      analyticsLevel: 'basic',
    },
  },
  PLUS: {
    code: 'PLUS',
    nameEn: 'Plus',
    nameAr: 'بلس',
    priceMinor: 399,
    currency: 'USD',
    billingInterval: 'MONTH',
    quotas: {
      maxProfiles: 2,
      maxBlocks: 24,
      maxDrops: 15,
      maxMediaBytes: 250 * 1024 * 1024,
      customDomainAllowed: false,
      removeBrandingAllowed: true,
      analyticsLevel: 'enhanced',
    },
  },
  PRO: {
    code: 'PRO',
    nameEn: 'Pro',
    nameAr: 'برو',
    priceMinor: 799,
    currency: 'USD',
    billingInterval: 'MONTH',
    quotas: {
      maxProfiles: 5,
      maxBlocks: 60,
      maxDrops: 60,
      maxMediaBytes: 1024 * 1024 * 1024,
      customDomainAllowed: true,
      removeBrandingAllowed: true,
      analyticsLevel: 'advanced',
    },
  },
};

export function getPlanQuotas(planCode: string | null | undefined): PlanQuotas {
  if (planCode === 'PRO') return PLAN_CATALOG.PRO.quotas;
  if (planCode === 'PLUS') return PLAN_CATALOG.PLUS.quotas;
  return PLAN_CATALOG.FREE.quotas;
}

export function canAddBlock(planCode: PlanCode, currentCount: number): boolean {
  return currentCount < getPlanQuotas(planCode).maxBlocks;
}

export function canCreateDrop(planCode: PlanCode, currentCount: number): boolean {
  return currentCount < getPlanQuotas(planCode).maxDrops;
}

export function canUploadMedia(
  planCode: PlanCode,
  currentUsedBytes: number,
  incomingBytes: number
): boolean {
  if (incomingBytes <= 0) return false;
  return currentUsedBytes + incomingBytes <= getPlanQuotas(planCode).maxMediaBytes;
}

export function canUseThemeMinPlan(userPlan: PlanCode, themeMinPlan: PlanCode): boolean {
  const rank: Record<PlanCode, number> = { FREE: 0, PLUS: 1, PRO: 2 };
  return rank[userPlan] >= rank[themeMinPlan];
}

export function formatMinorCurrency(amountMinor: number, currency = 'USD', locale = 'en'): string {
  const major = amountMinor / 100;
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-SA' : 'en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: amountMinor === 0 ? 0 : 2,
  }).format(major);
}
