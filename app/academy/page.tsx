import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import AcademyProductStage from "@/components/academy/AcademyProductStage";
import { LanguageLogo } from "@/components/academy/LanguageLogo";
import {
  ArrowIcon,
  CheckIcon,
  AcademyHeroVisual,
  FeatureCard,
} from "@/components/academy/AcademyLandingParts";
import {
  ACADEMY_TUTOR_NAME,
  academyFaqs,
  academyLanguages,
  academySubscriptionPlan,
  academyTracks,
  DIAMONDS_TO_UNLOCK_CERTIFICATE,
  howAcademyWorks,
  learningPathModules,
  REFERRALS_PER_DIAMOND,
} from "@/lib/academy";
import { certificatePriceCents } from "@/lib/flutterwave";
import { listingFeeCents, marketplaceCurrency, platformSharePercent } from "@/lib/paystack";
import {
  buildMetadata,
  buildProductJsonLd,
  buildWebPageJsonLd,
  serializeJsonLd,
  SITE_URL,
} from "@/lib/seo";

const academyMetadataDescription = `Learn to code with free, structured, gamified courses: lessons, practice, assessments, and projects, with certificates and support from ${ACADEMY_TUTOR_NAME} along the way.`;

// Computed from the live, env-overridable price (lib/flutterwave.ts) rather than
// the static code constant, so this page can never quote a certificate price
// that differs from what checkout actually charges.
const certificatePrice = `$${(certificatePriceCents() / 100).toFixed(2)}`;
const resolvedAcademyFaqs = academyFaqs.map((faq) =>
  faq.question === "How much does a certificate cost?"
    ? {
        ...faq,
        answer: `Certificates are ${certificatePrice} each, free for active subscribers, or free once you've earned ${DIAMONDS_TO_UNLOCK_CERTIFICATE} diamonds.`,
      }
    : faq,
);

const academyMetadataKeywords = [
  "AI learning platform",
  "learn to code for free",
  "gamified learning paths",
  "structured online courses",
  "project-based learning",
];

interface AcademyPageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({
  searchParams,
}: AcademyPageProps): Promise<Metadata> {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const hasReferral =
    typeof resolvedSearchParams.ref === "string" &&
    resolvedSearchParams.ref.trim().length > 0;

  return buildMetadata({
    title: hasReferral
      ? "You’re Invited to Hephan Academy"
      : "Free, Gamified Courses with an AI Tutor",
    description: hasReferral
      ? `You’ve been invited to Hephan Academy. Learn to code with free, structured courses, earn XP and badges, and get support from ${ACADEMY_TUTOR_NAME} along the way.`
      : academyMetadataDescription,
    path: "/academy",
    keywords: academyMetadataKeywords,
    ogImage: "/academy/opengraph-image",
    imageAlt:
      "Hephan Academy free, gamified courses with an AI tutor and earned certificates",
  });
}
export const dynamic = "force-dynamic";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    buildWebPageJsonLd({
      path: "/academy",
      name: "Hephan Academy - Free, Gamified Courses with an AI Tutor",
      description: academyMetadataDescription,
      keywords: academyMetadataKeywords,
    }),
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/academy#educationalorganization`,
      name: "Hephan Academy",
      url: `${SITE_URL}/academy`,
      description:
        "A free, gamified academy for structured programming courses, with an AI tutor subscription and earned certificates.",
      parentOrganization: { "@id": `${SITE_URL}/#organization` },
      offers: [
        {
          "@type": "Offer",
          name: "All course content",
          price: "0",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/academy#learning-options`,
        },
        {
          "@type": "Offer",
          name: academySubscriptionPlan.name,
          price: (academySubscriptionPlan.priceCents / 100).toFixed(2),
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/academy#learning-options`,
        },
      ],
    },
    buildProductJsonLd({
      name: "Hephan Academy",
      path: "/academy",
      description: academyMetadataDescription,
      image: "/academy/opengraph-image",
      applicationCategory: "EducationalApplication",
      offers: [
        {
          name: "All course content",
          price: "0",
          priceCurrency: "USD",
          url: "/academy#learning-options",
        },
        {
          name: academySubscriptionPlan.name,
          price: (academySubscriptionPlan.priceCents / 100).toFixed(2),
          priceCurrency: "USD",
          url: "/academy#learning-options",
        },
      ],
    }),
  ],
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: resolvedAcademyFaqs.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

function buildAcademyStartHref(referralCode?: string) {
  if (!referralCode) return "/academy/dashboard";
  const params = new URLSearchParams({ ref: referralCode });
  return `/academy/dashboard?${params.toString()}`;
}

function formatCurrency(cents: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 0 }).format(cents / 100);
  } catch {
    return `${currency} ${(cents / 100).toFixed(0)}`;
  }
}

export default async function AcademyPage({ searchParams }: AcademyPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const referralCode =
    typeof resolvedSearchParams.ref === "string"
      ? resolvedSearchParams.ref.trim()
      : "";
  const academyStartHref = buildAcademyStartHref(referralCode);
  const creatorSharePercent = platformSharePercent();
  const listingFee = listingFeeCents();
  const creatorListingFee = listingFee > 0 ? formatCurrency(listingFee, marketplaceCurrency()) : null;

  return (
    <div className="academy-app-font -mt-24 overflow-hidden bg-[var(--bg-primary)] pt-24 text-[var(--text-primary)] md:-mt-28 md:pt-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
      />

      <section className="relative overflow-hidden border-b border-[var(--border-primary)] px-6 pb-24 pt-16 md:px-12 md:pb-32 md:pt-24">
        <div className="ambient-glow pointer-events-none absolute inset-x-0 top-0 h-[48rem] bg-[radial-gradient(circle_at_24%_0%,rgba(255,75,31,0.2),transparent_52%)]" />
        <div className="hephan-grid pointer-events-none absolute inset-0 opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        <div className="ambient-glow pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full bg-cyan-300/[0.07] blur-[110px] [animation-delay:-10s] [animation-direction:alternate-reverse]" />

        <div className="relative mx-auto grid max-w-[1400px] gap-16 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <div className="min-w-0">
            <Reveal>
              <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-border bg-surface px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-muted">
                <span className="h-2 w-2 rounded-full bg-ember" />
                Hephan Academy
              </div>
              <h1 className="max-w-[780px] text-balance text-[clamp(3rem,5.4vw,6.1rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
                Learn to build, one course{" "}
                <span className="relative inline-block whitespace-nowrap text-accent-text">
                  at a time.
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 300 14"
                    preserveAspectRatio="none"
                    className="absolute -bottom-2 left-0 h-[0.16em] w-full"
                  >
                    <path
                      d="M2 9 C 60 2, 120 13, 180 6 S 270 4, 298 8"
                      fill="none"
                      stroke="#FF4B1F"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
              <p className="mt-7 max-w-2xl text-lg leading-8 text-[var(--text-secondary)] md:text-xl">
                Structured, gamified courses across languages and levels.
                Every lesson, project, and quiz is free, with {ACADEMY_TUTOR_NAME}{" "}
                support and visible progress along the way.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={academyStartHref}
                  className="btn-primary gap-2"
                >
                  Start learning for free
                  <ArrowIcon />
                </Link>
                <Link href="#learning-options" className="btn-secondary">
                  See pricing
                </Link>
              </div>
              <div className="mt-10 border-t border-[var(--border-primary)] pt-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--text-tertiary)]">
                  Start with
                </p>
                <ul className="mt-3 flex flex-wrap gap-2.5">
                  {academyLanguages
                    .filter((language) => language.available)
                    .map((language) => (
                      <li
                        key={language.id}
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--border-secondary)] bg-surface px-3.5 py-2 text-xs font-medium"
                      >
                        <LanguageLogo language={language.id} className="h-4 w-4" />
                        {language.label}
                      </li>
                    ))}
                  <li className="inline-flex items-center rounded-full border border-dashed border-[var(--border-primary)] px-3.5 py-2 text-xs font-medium text-[var(--text-tertiary)]">
                    +{academyLanguages.filter((language) => !language.available).length} more soon
                  </li>
                </ul>
                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[var(--text-tertiary)]">
                  {["Free forever to learn", "Learn at your level", "Build portfolio proof"].map((item) => (
                    <span key={item} className="inline-flex items-center gap-2">
                      <CheckIcon />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-6 text-sm text-[var(--text-secondary)]">
                Want to teach instead?{" "}
                <Link href="#teach" className="font-medium text-accent-text underline underline-offset-4">
                  Sell your course on Hephan
                </Link>
              </p>
            </Reveal>
          </div>

          <Reveal delay={120} variant="scale" className="min-w-0">
            <AcademyHeroVisual />
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="inside-title" className="relative overflow-hidden border-b border-[var(--border-primary)] px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto max-w-[1400px]">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="label-sm">Inside the app</p>
            <h2 id="inside-title" className="mt-4 text-balance text-4xl font-medium tracking-[-0.04em] md:text-6xl">
              Your path, your goal, your streak.
            </h2>
            <p className="mt-5 text-lg leading-8 text-[var(--text-secondary)]">
              Every lesson sits on a clear path. Short questions give instant feedback, and a daily
              goal and streak keep you coming back.
            </p>
          </Reveal>
          <Reveal className="mt-12 md:mt-16" variant="scale">
            <AcademyProductStage />
          </Reveal>
        </div>
      </section>

      <section className="border-b border-[var(--border-primary)] bg-[var(--bg-secondary)] px-6 py-8 md:px-12">
        <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-6 md:grid-cols-4">
          {[
            ["AI-built", "Curriculum"],
            ["Project-first", "Practice"],
            ["Live", "Progress"],
            ["Earned", "Certificates"],
          ].map(([value, label]) => (
            <div
              key={label}
              className="border-l border-ember/35 pl-4 md:pl-6"
            >
              <p className="text-lg font-semibold md:text-xl">{value}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.15em] text-[var(--text-tertiary)]">
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="how-it-works"
        className="relative px-6 py-24 md:px-12 md:py-36"
      >
        <div className="mx-auto max-w-[1400px]">
          <Reveal className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr] lg:items-end">
            <div>
              <p className="label-sm">A better way to learn</p>
              <h2 className="mt-4 text-4xl font-medium tracking-[-0.04em] md:text-6xl">
                From curious to capable.
              </h2>
            </div>
            <p className="max-w-2xl text-lg leading-8 text-[var(--text-secondary)] lg:justify-self-end">
              One connected learning loop replaces scattered bookmarks, random
              videos, and courses that never quite fit.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {howAcademyWorks.map((step, index) => (
              <Reveal key={step} delay={index * 45} variant="scale">
                <article
                  className={`group relative h-full min-h-60 overflow-hidden rounded-[1.75rem] border p-6 transition duration-300 hover:-translate-y-1 md:p-7 ${index === 0 ? "border-[var(--border-primary)] bg-surface" : "border-[var(--border-primary)] bg-[color-mix(in_srgb,var(--text-primary)_3%,transparent)]"}`}
                >
                  <div className="flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-2 font-mono text-sm font-medium text-fg">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-5xl font-medium text-[color-mix(in_srgb,var(--text-primary)_7%,transparent)]">
                      ↗
                    </span>
                  </div>
                  <h3 className="mt-14 max-w-xs text-2xl font-medium leading-tight tracking-[-0.025em]">
                    {step}
                  </h3>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--border-primary)] bg-[var(--bg-secondary)] px-6 py-24 md:px-12 md:py-36">
        <div className="mx-auto max-w-[1400px]">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="label-sm">Everything stays connected</p>
            <h2 className="mt-4 text-4xl font-medium tracking-[-0.04em] md:text-6xl">
              One workspace. Your whole learning story.
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-[var(--text-secondary)]">
              Pick a course, study the material, ask for help, submit real
              work, and watch progress become proof.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-4 lg:grid-cols-12">
            <FeatureCard
              className="lg:col-span-7"
              eyebrow="Curriculum engine"
              title="A real course, not a list of links."
              body="Structured modules, detailed lessons, practical exercises, graded quizzes, assignments, and a final project built around one outcome."
              accent
            >
              <div className="mt-8 grid gap-2 sm:grid-cols-2">
                {learningPathModules.slice(0, 6).map((item, index) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-3 text-sm"
                  >
                    <span className="text-xs font-bold text-accent-text">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </FeatureCard>
            <FeatureCard
              className="lg:col-span-5"
              eyebrow={ACADEMY_TUTOR_NAME}
              title="Help that knows the lesson."
              body="Ask for another explanation, a compact example, or a useful hint without leaving the module you are working through."
            >
              <div className="mt-8 space-y-3">
                <div className="ml-12 rounded-2xl bg-fg p-4 text-sm leading-6 text-bg">
                  Can you explain state using a real app example?
                </div>
                <div className="mr-8 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4 text-sm leading-6 text-[var(--text-secondary)]">
                  Think of a shopping cart: state is the current list of items,
                  and the UI updates whenever that list changes.
                </div>
              </div>
            </FeatureCard>
            <FeatureCard
              className="lg:col-span-4"
              eyebrow="Assessments"
              title="Know what actually stuck."
              body="Every module combines checks for understanding with work you can demonstrate."
            />
            <FeatureCard
              className="lg:col-span-4"
              eyebrow="Momentum"
              title="Progress you can see."
              body="Completed lessons, quiz scores, submissions, and activity update from real learning events."
            />
            <FeatureCard
              className="lg:col-span-4"
              eyebrow="Proof"
              title="Finish with something earned."
              body="Complete the path and final project to unlock a verifiable Hephan Academy certificate."
            />
          </div>
        </div>
      </section>

      <section
        id="learning-options"
        className="relative overflow-hidden border-y border-[var(--border-primary)] bg-[var(--bg-secondary)] px-6 py-24 md:px-12 md:py-32"
      >
        <div className="hephan-grid pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(circle_at_center,black,transparent_72%)]" />

        <div className="relative mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[0.88fr_1.12fr] lg:items-end">
          <Reveal>
            <p className="label-sm">Simple pricing</p>
            <h2 className="mt-5 max-w-3xl text-4xl font-medium leading-[0.98] tracking-[-0.045em] md:text-6xl">
              Free to learn. Pay only for extras.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-[var(--text-secondary)]">
              Every course, lesson, quiz, and project is free, no subscription
              required. Subscribe for unlimited {ACADEMY_TUTOR_NAME} help, or
              unlock certificates individually.
            </p>
          </Reveal>
          <Reveal delay={80} variant="scale">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ["Free", "every course & lesson"],
                [academySubscriptionPlan.price, `${ACADEMY_TUTOR_NAME} tutor / mo`],
                [certificatePrice, "per certificate"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-3xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5 shadow-sm"
                >
                  <p className="text-4xl font-semibold tracking-[-0.03em] text-fg">
                    {value}
                  </p>
                  <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="relative mx-auto mt-12 grid max-w-[1400px] gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal variant="scale">
            <article className="relative overflow-hidden rounded-[2rem] border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6 shadow-[0_28px_90px_rgba(40,36,70,0.09)] dark:shadow-[0_28px_90px_rgba(0,0,0,0.22)] md:p-8">
              <div className="relative grid gap-8 md:grid-cols-[0.85fr_1.15fr] md:items-center">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.14em] text-muted">
                    {academySubscriptionPlan.name}
                  </p>
                  <div className="mt-6 flex items-end gap-2">
                    <p className="text-7xl font-semibold tracking-[-0.05em]">
                      {academySubscriptionPlan.price}
                    </p>
                    <p className="pb-3 text-sm font-semibold text-[var(--text-tertiary)]">
                      {academySubscriptionPlan.cadence}
                    </p>
                  </div>
                  <p className="mt-5 text-sm leading-7 text-[var(--text-secondary)]">
                    {academySubscriptionPlan.description}
                  </p>
                  <Link
                    href={academyStartHref}
                    className="btn-primary mt-7 w-full justify-center md:w-auto"
                  >
                    Open Academy app <ArrowIcon />
                  </Link>
                </div>
                <div className="grid gap-3">
                  {academySubscriptionPlan.includes.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 rounded-2xl border border-[var(--border-primary)] bg-[color-mix(in_srgb,var(--text-primary)_3%,transparent)] p-4 text-sm"
                    >
                      <CheckIcon />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </Reveal>
          <Reveal delay={100} variant="scale">
            <aside className="dark-visual h-full rounded-[2rem] border border-white/10 bg-[#111018] p-6 text-white shadow-[0_28px_90px_rgba(0,0,0,0.22)] md:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">
                Unlock a certificate
              </p>
              <div className="mt-6 grid gap-3">
                {[
                  ["Subscribe", "Free while your subscription is active"],
                  [certificatePrice, "Pay once per certificate"],
                  [
                    `${DIAMONDS_TO_UNLOCK_CERTIFICATE} diamonds`,
                    `Earn 1 diamond per ${REFERRALS_PER_DIAMOND} referrals`,
                  ],
                ].map(([value, label]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-sm font-semibold text-white"
                  >
                    <span>{label}</span>
                    <span className="text-ember">{value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-8 border-t border-white/10 pt-5 text-sm leading-7 text-white/60">
                <strong className="text-white">Diamonds:</strong> Refer{" "}
                {REFERRALS_PER_DIAMOND} friends to earn 1 diamond.{" "}
                {DIAMONDS_TO_UNLOCK_CERTIFICATE} diamonds unlock a certificate
                for free, no subscription needed.
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-[var(--border-primary)] bg-[var(--bg-secondary)] px-6 py-24 md:px-12 md:py-32">
        <div className="mx-auto max-w-[1400px]">
          <Reveal className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="label-sm">Pick a track</p>
              <h2 className="mt-4 text-4xl font-medium tracking-[-0.04em] md:text-6xl">
                Three languages. Three levels each.
              </h2>
            </div>
            <p className="max-w-md text-[var(--text-secondary)]">
              Every level ends with a project you build yourself, inside the
              Academy workspace. C++ and Java are on the way.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {academyTracks.map((track, index) => (
              <Reveal key={track.language} delay={index * 60} variant="scale">
                <article className="flex h-full flex-col rounded-[1.75rem] border border-[var(--border-primary)] bg-[var(--bg-primary)] p-7">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-2">
                      <LanguageLogo language={track.language} className="h-6 w-6" />
                    </span>
                    <h3 className="text-2xl font-semibold">{track.name}</h3>
                  </div>
                  <p className="mt-5 leading-7 text-[var(--text-secondary)]">{track.summary}</p>
                  <ol className="mt-7 flex-1 border-t border-[var(--border-primary)]">
                    {track.levels.map((item) => (
                      <li
                        key={item.level}
                        className="flex items-baseline justify-between gap-4 border-b border-[var(--border-primary)] py-3.5"
                      >
                        <span className="font-mono text-label uppercase text-[var(--text-tertiary)]">{item.level}</span>
                        <span className="text-right text-sm font-medium">{item.project}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-5 text-xs text-[var(--text-tertiary)]">Final project at each level</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="teach" aria-labelledby="teach-title" className="px-6 py-24 md:px-12 md:py-32">
        <div className="mx-auto max-w-[1200px]">
          <Reveal>
            <div className="grid gap-10 rounded-[2rem] border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-7 md:p-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
              <div>
                <p className="label-sm">Creator Studio</p>
                <h2 id="teach-title" className="mt-4 text-4xl font-medium tracking-[-0.04em] md:text-6xl">
                  Teach on Hephan.
                </h2>
                <p className="mt-5 max-w-xl text-lg leading-8 text-[var(--text-secondary)]">
                  Know something worth teaching? Build a video course in Creator Studio and sell it on the
                  Academy marketplace. You keep {100 - creatorSharePercent}% of every sale, paid straight to
                  your bank.
                </p>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <Link href="/academy/studio" className="btn-primary gap-2">
                    Open Creator Studio
                    <ArrowIcon />
                  </Link>
                </div>
                <p className="mt-5 text-sm text-[var(--text-tertiary)]">
                  Use your existing Hephan account, or create one in a minute.
                </p>
              </div>
              <ol className="space-y-5 border-t border-[var(--border-primary)] pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
                {[
                  ["01", "Apply", "Your legal name, a government ID and the bank account for payouts."],
                  [
                    "02",
                    "Pay the listing fee",
                    `${creatorListingFee ? `${creatorListingFee}, once.` : "A small one-time fee."} Refunded in full if we can't approve you.`,
                  ],
                  ["03", "Get approved", "We review every creator within 24 hours."],
                  ["04", "Publish and earn", "Each course is reviewed before it goes on the marketplace. Then you earn from every sale."],
                ].map(([number, title, body]) => (
                  <li key={number} className="flex gap-5">
                    <span className="pt-1 font-mono text-label text-accent-text">{number}</span>
                    <span>
                      <span className="block text-lg font-semibold">{title}</span>
                      <span className="mt-1 block leading-7 text-[var(--text-secondary)]">{body}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="faq" className="px-6 py-24 md:px-12 md:py-36">
        <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[0.7fr_1.3fr]">
          <Reveal>
            <p className="label-sm">Questions, answered</p>
            <h2 className="mt-4 text-4xl font-medium tracking-[-0.04em] md:text-6xl">
              Before you begin.
            </h2>
          </Reveal>
          <div className="divide-y divide-[var(--border-primary)] border-y border-[var(--border-primary)]">
            {resolvedAcademyFaqs.map((faq, index) => (
              <Reveal key={faq.question} delay={index * 35}>
                <details className="group py-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold">
                    <span>{faq.question}</span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-primary)] text-xl font-light transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="max-w-2xl pt-4 leading-7 text-[var(--text-secondary)]">
                    {faq.answer}
                  </p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-24 md:px-12 md:pb-32">
        <Reveal className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[2.5rem] border border-border bg-surface px-7 py-16 text-center md:px-12 md:py-24">
          <div className="relative">
            <p className="label-sm text-muted">
              Your next chapter
            </p>
            <h2 className="mx-auto mt-5 max-w-4xl text-4xl font-medium leading-[1.02] tracking-[-0.045em] md:text-7xl">
              A clear path is one decision away.
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-[var(--text-secondary)]">
              Every course is free to start. Subscribe anytime to unlock{" "}
              {ACADEMY_TUTOR_NAME}, your AI tutor.
            </p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href={academyStartHref}
                className="btn-primary"
              >
                Start learning <ArrowIcon />
              </Link>
              <Link href="#learning-options" className="btn-secondary">
                See pricing
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
