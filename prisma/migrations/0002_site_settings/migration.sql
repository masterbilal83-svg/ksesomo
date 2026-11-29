-- AlterTable
ALTER TABLE "users" ADD COLUMN "theme_preference" VARCHAR(16) NOT NULL DEFAULT 'system';

-- CreateTable
CREATE TABLE "site_settings" (
    "id" VARCHAR(32) NOT NULL DEFAULT 'default',
    "site_name_en" VARCHAR(80) NOT NULL DEFAULT 'FRAMEKIT',
    "site_name_ar" VARCHAR(80) NOT NULL DEFAULT 'FRAMEKIT',
    "site_description_en" VARCHAR(240) NOT NULL DEFAULT 'One link. Your whole digital world.',
    "site_description_ar" VARCHAR(240) NOT NULL DEFAULT 'رابط واحد. عالمك الرقمي بالكامل.',
    "default_locale" VARCHAR(10) NOT NULL DEFAULT 'en',
    "enabled_locales" TEXT[] DEFAULT ARRAY['en', 'ar']::TEXT[],
    "default_theme" VARCHAR(16) NOT NULL DEFAULT 'system',
    "default_profile_visibility" VARCHAR(16) NOT NULL DEFAULT 'PRIVATE',
    "seo_title" VARCHAR(120) NOT NULL DEFAULT 'FRAMEKIT — Global Personal Web Identity Platform',
    "seo_description" VARCHAR(240) NOT NULL DEFAULT 'One link. Your whole digital world. Build a fast, bilingual mini-website for your social bio.',
    "maintenance_mode" BOOLEAN NOT NULL DEFAULT false,
    "allow_public_explore" BOOLEAN NOT NULL DEFAULT true,
    "allow_public_sharing" BOOLEAN NOT NULL DEFAULT true,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);
