import { NextRequest, NextResponse } from 'next/server';
import { getPublicProfileByUsername } from '@/lib/profiles/repository';
import { generateVCard } from '@/lib/validation/security';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  const locale = req.nextUrl.searchParams.get('locale') === 'ar' ? 'ar' : 'en';
  const profile = await getPublicProfileByUsername(username);

  if (!profile || profile.visibility === 'PRIVATE') {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  const contactBlock = profile.blocks.find(
    (b) => b.type === 'contactCard' && b.visible && b.config.includeVCard === true
  );
  if (!contactBlock) {
    return NextResponse.json({ error: 'VCARD_NOT_PUBLISHED' }, { status: 404 });
  }

  const vcf = generateVCard({
    displayName: locale === 'ar' ? profile.displayNameAr : profile.displayNameEn,
    headline: locale === 'ar' ? profile.headlineAr : profile.headlineEn,
    email: typeof contactBlock.config.email === 'string' ? contactBlock.config.email : undefined,
    phone: typeof contactBlock.config.phone === 'string' ? contactBlock.config.phone : undefined,
    website:
      typeof contactBlock.config.website === 'string' ? contactBlock.config.website : undefined,
    coarseLocation:
      locale === 'ar' ? profile.coarseLocationAr : profile.coarseLocationEn,
  });

  return new NextResponse(vcf, {
    status: 200,
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': `attachment; filename="${profile.username}.vcf"`,
      'Cache-Control': 'public, max-age=300',
    },
  });
}
