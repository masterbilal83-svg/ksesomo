import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';

const IG_BIOS = [
  {
    label: 'Editorial / Creator Bio',
    text: 'FRAMEKIT · One link. Your whole digital world.\nLinks, visual Drops & vCard — built in Arabic & English.',
  },
  {
    label: 'Minimalist Bio',
    text: 'YOUR SPACE. YOUR STORY. ONE LINK.\nBuild a fast personal web identity page ↓',
  },
  {
    label: 'Arabic Bio',
    text: 'FRAMEKIT · مساحتك. قصتك. رابط واحد.\nروابطك، معرض أعمالك، وصفحات Drops في صفحة واحدة ثنائية اللغة ↓',
  },
];

const POST_CONCEPTS = [
  '01. Before / After: Replacing a plain list of 6 links with a structured visual showcase + Current Drop.',
  '02. Meet Drops: Why temporary campaign mini-pages keep your main bio calm and focused.',
  '03. Arabic RTL + English LTR: One profile handle that adapts seamlessly in both languages.',
  '04. Eight Starter Templates: Side-by-side layout walkthrough for creators, gamers, students, and photographers.',
  '05. Digital Contact Card: Exporting a clean .vcf vCard without exposing private details by default.',
  '06. Gamer Setup Sheet: Hardware specs, stream schedule, and Discord hub in Graphite Rig.',
  '07. Student Portfolio: How to present academic projects and a resume without clutter.',
  '08. QR Poster Card: Sharing your FRAMEKIT SVG/PNG QR code at exhibitions and meetups.',
  '09. Privacy-First Analytics: Understanding views and clicks without invasive cross-site tracking.',
  '10. Small Business Hours & Services: One link for services, booking link, and seasonal Drops.',
];

const REEL_SCRIPTS = [
  {
    title: 'Reel 01 · Your Bio Link Deserves Structure (20s)',
    beats: 'Hook (0–3s): Screen recording of a cluttered link list. Cut (4–12s): Switching to FRAMEKIT Studio with Showcase Grid + Current Drop. Close (13–20s): Copying the single URL and pasting into bio.',
  },
  {
    title: 'Reel 02 · Launch a Drop in 60 Seconds (25s)',
    beats: 'Show selecting "Create Drop", adding cover photo + summary + RSVP opt-in, and viewing /en/u/samira/drops/summer-project on mobile.',
  },
  {
    title: 'Reel 03 · One Profile, Two Languages (18s)',
    beats: 'Open /en/u/samira -> tap language switcher -> smooth transition to /ar/u/samira with full RTL layout preservation.',
  },
  {
    title: 'Reel 04 · Phone vs Desktop Live Studio (22s)',
    beats: 'Toggle Phone and Desktop preview frames while reordering blocks and changing accent color in Page Studio.',
  },
  {
    title: 'Reel 05 · Scan-to-Save vCard at Events (15s)',
    beats: 'Open QR modal -> export crisp SVG/PNG -> demonstrate Contact Card .vcf download.',
  },
];

const LAUNCH_CAPTIONS = [
  'Launch Caption 01 (EN): Your bio link does not need to look like a plain checklist. FRAMEKIT gives creators, students, gamers, and studios one structured page with visual blocks, bilingual RTL/LTR support, and standalone Drops. Try the Page Studio on our site.',
  'Launch Caption 02 (EN): Launching a project, exhibition, or meetup? Publish a standalone Drop under your FRAMEKIT handle instead of crowding your main links. Clean URL, share card, and optional RSVP.',
  'Launch Caption 03 (AR): مساحتك. قصتك. رابط واحد. بنينا FRAMEKIT ليكون صفحة هويتك الشخصية باللغتين العربية والإنجليزية — روابط، معرض أعمال، بطاقة تواصل، وصفحات Drops مستقلة.',
];

const CALENDAR = [
  'Week 1 · Day 1: Brand manifesto carousel (YOUR SPACE. YOUR STORY. ONE LINK.)',
  'Week 1 · Day 3: Reel 01 — Bio link structure walkthrough (demonstration profile)',
  'Week 1 · Day 5: 8 Templates showcase swipe post',
  'Week 1 · Day 7: Bilingual RTL/LTR feature spotlight',
  'Week 2 · Day 9: Reel 02 — Standalone Drops explanation',
  'Week 2 · Day 11: Student & Professional CV template spotlight',
  'Week 2 · Day 13: QR + vCard networking tip',
  'Week 2 · Day 14: Community feedback prompt (no fabricated testimonials)',
];

export default async function LaunchKitPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
          {dict.nav.launchKit} · Demonstration Marketing Assets
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
          FRAMEKIT Instagram &amp; Launch Package
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400">
          Original launch copy, visual token reference, post concepts, Reel scripts, and a 2-week publishing calendar. All profile examples shown are labeled demonstration content.
        </p>
      </div>

      {/* Brand Tokens */}
      <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
        <h2 className="text-lg font-bold">01. Brand Overview &amp; Visual Tokens</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          {[
            { name: 'Indigo Accent', hex: '#4F46E5' },
            { name: 'Ink', hex: '#0F172A' },
            { name: 'Graphite', hex: '#475569' },
            { name: 'Cool Border', hex: '#E2E8F0' },
            { name: 'Pearl Canvas', hex: '#FAFAFB' },
          ].map((sw) => (
            <div key={sw.hex} className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3 space-y-2">
              <div className="h-10 rounded-md border border-black/10" style={{ backgroundColor: sw.hex }} />
              <p className="font-semibold">{sw.name}</p>
              <p className="font-tabular text-slate-500">{sw.hex}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Instagram Bio Suggestions */}
      <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
        <h2 className="text-lg font-bold">02. Instagram Profile Bio Suggestions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {IG_BIOS.map((bio) => (
            <div key={bio.label} className="rounded-xl border border-slate-200 dark:border-zinc-800 p-4 space-y-2">
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{bio.label}</p>
              <p className="text-xs whitespace-pre-line text-slate-700 dark:text-zinc-300 leading-relaxed">
                {bio.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 10 Post Concepts */}
      <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
        <h2 className="text-lg font-bold">03. 10 Original Post Concepts</h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-zinc-300">
          {POST_CONCEPTS.map((concept) => (
            <li key={concept} className="rounded-lg border border-slate-100 dark:border-zinc-800 p-3">
              {concept}
            </li>
          ))}
        </ul>
      </section>

      {/* 5 Reel Scripts */}
      <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
        <h2 className="text-lg font-bold">04. 5 Short Demo Reel Scripts</h2>
        <div className="space-y-3">
          {REEL_SCRIPTS.map((script) => (
            <div key={script.title} className="rounded-xl border border-slate-100 dark:border-zinc-800 p-4 space-y-1">
              <p className="text-sm font-semibold">{script.title}</p>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">{script.beats}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Launch Captions & 2-Week Calendar */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-3">
          <h2 className="text-lg font-bold">05. Launch Captions &amp; Referral Wording</h2>
          <div className="space-y-3 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
            {LAUNCH_CAPTIONS.map((cap, i) => (
              <p key={i} className="border-b border-slate-100 dark:border-zinc-800 pb-3">
                {cap}
              </p>
            ))}
            <p className="text-slate-500 dark:text-zinc-400">
              Optional user share wording: &ldquo;I moved my links and project showcase onto one FRAMEKIT page — build yours at framekit.example.&rdquo;
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-3">
          <h2 className="text-lg font-bold">06. Two-Week Posting Calendar</h2>
          <ul className="space-y-2 text-xs text-slate-700 dark:text-zinc-300">
            {CALENDAR.map((item) => (
              <li key={item} className="border-b border-slate-100 dark:border-zinc-800 pb-2">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
