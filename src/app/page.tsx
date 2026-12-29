import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import {
  ArrowRightIcon,
  AwardIcon,
  BarChartIcon,
  BrandLogo,
  CheckCircleIcon,
  ClockIcon,
  CodeIcon,
  HistoryIcon,
  MessageSquareIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TargetIcon,
} from "@/components/icons";
import { DimensionBars, ScoreRing } from "@/components/score-visuals";

const features = [
  {
    icon: SparklesIcon,
    title: "AI Mock Interviews",
    description:
      "Simulate realistic technical and behavioral interviews in a calm, distraction-free studio with timers and optional voice dictation.",
    tag: "Focus & review modes",
  },
  {
    icon: CodeIcon,
    title: "Smart Question Generation",
    description:
      "Generate tailored questions by target role, difficulty level, interview type, and specific skills or topics you want to drill.",
    tag: "Role & topic specific",
  },
  {
    icon: TargetIcon,
    title: "Rubric-Based Evaluation",
    description:
      "Every answer is scored from 0–100 across technical depth, clarity, structure, and relevance—never vague generic praise.",
    tag: "4-dimension scoring",
  },
  {
    icon: BarChartIcon,
    title: "Performance Analytics",
    description:
      "Track score trends across sessions, compare role readiness, and spot recurring strengths and blind spots instantly.",
    tag: "Visual progress insights",
  },
  {
    icon: MessageSquareIcon,
    title: "Personalized Feedback",
    description:
      "Get concrete strengths, prioritized improvements, a practical next drill, and an example stronger response to learn from.",
    tag: "Actionable coaching",
  },
  {
    icon: HistoryIcon,
    title: "Interview History",
    description:
      "Every session, answer, score, and AI review is persisted securely in PostgreSQL so you can revisit and sharpen past answers.",
    tag: "Full session archive",
  },
];

const roles = [
  "Software Engineering",
  "Frontend & React",
  "Backend & APIs",
  "Data Science & ML",
  "Product Management",
  "UX & Product Design",
  "DevOps & Cloud",
];

const steps = [
  {
    number: "01",
    title: "Configure your mock interview",
    description:
      "Pick your target role, choose technical, behavioral, or mixed focus, set difficulty, and add optional topics like SQL, React, or system design.",
  },
  {
    number: "02",
    title: "Practice like it’s the real room",
    description:
      "Step through questions one by one with a live timer, write or dictate your response, and save progress at your own pace.",
  },
  {
    number: "03",
    title: "Review scores & level up",
    description:
      "Receive instant AI scoring, rubric breakdowns, stronger sample answers, and aggregated analytics showing exactly what to improve next.",
  },
];

export default async function Home() {
  const user = await getCurrentUser().catch(() => null);
  const primaryHref = user ? "/dashboard" : "/register";
  const primaryLabel = user ? "Open workspace" : "Start practicing free";

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-10">
            <Link href="/" aria-label="Intervexa home">
              <BrandLogo />
            </Link>
            <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex" aria-label="Primary">
              <a href="#features" className="transition hover:text-slate-900">Features</a>
              <a href="#how-it-works" className="transition hover:text-slate-900">How it works</a>
              <a href="#preview" className="transition hover:text-slate-900">Live preview</a>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Dashboard
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center rounded-xl px-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
                >
                  Get started
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="hero-mesh relative overflow-hidden border-b border-slate-200/70">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 md:py-24 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-xs">
                <SparklesIcon className="h-3.5 w-3.5" />
                AI-powered interview coaching
              </div>

              <h1 className="mt-6 text-4xl font-bold tracking-[-0.035em] text-slate-950 sm:text-5xl lg:text-[58px] lg:leading-[1.06]">
                Practice smarter.{" "}
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Walk in ready.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Intervexa simulates realistic technical and behavioral interviews, scores every answer on a clear rubric, and turns your practice history into an actionable roadmap.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href={primaryHref}
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/25"
                >
                  {primaryLabel}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50"
                >
                  See how it works
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon className="h-4 w-4 text-emerald-600" />
                  Role-specific AI questions
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon className="h-4 w-4 text-emerald-600" />
                  Instant 0–100 rubric score
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheckIcon className="h-4 w-4 text-emerald-600" />
                  Private practice archive
                </span>
              </div>
            </div>

            {/* Product Studio Preview */}
            <div id="preview" className="lg:col-span-6">
              <div className="brand-card-hero overflow-hidden rounded-2xl border border-slate-200/90 bg-white">
                {/* Preview chrome */}
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/90 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span className="ml-2 text-xs font-medium text-slate-500">Mock Session · Backend Engineer</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Evaluated
                  </span>
                </div>

                {/* Question */}
                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-100">
                        Question 02 of 05
                      </span>
                      <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-100">
                        Medium
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 tabular-nums">
                      <ClockIcon className="h-3.5 w-3.5" />
                      02:14
                    </span>
                  </div>

                  <p className="mt-3.5 text-[15px] font-semibold leading-snug text-slate-900">
                    “How would you design an idempotent REST API for creating payments under unreliable network retries?”
                  </p>

                  {/* Candidate snippet */}
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[13px] leading-relaxed text-slate-600">
                    “I’d require clients to send an <span className="font-mono text-xs text-slate-800">Idempotency-Key</span> header stored with a unique constraint in PostgreSQL, lock the request state inside a transaction, and replay the saved response on duplicate retries…”
                  </div>

                  {/* AI Evaluation Card */}
                  <div className="dark-surface mt-4 rounded-xl p-4 text-white sm:p-5">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-4 sm:border-r sm:border-white/10 sm:pr-5">
                        <ScoreRing score={86} size={74} strokeWidth={7} dark />
                        <div>
                          <div className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                            <AwardIcon className="h-3.5 w-3.5" />
                            AI Score
                          </div>
                          <p className="mt-0.5 text-sm font-semibold text-white">Strong answer</p>
                          <p className="text-xs text-slate-400">Concrete DB pattern</p>
                        </div>
                      </div>
                      <div className="flex-1">
                        <DimensionBars
                          compact
                          dark
                          dimensions={{
                            technical: 90,
                            clarity: 84,
                            structure: 82,
                            relevance: 88,
                          }}
                        />
                      </div>
                    </div>
                    <div className="mt-4 flex items-start gap-2 border-t border-white/10 pt-3 text-xs leading-relaxed text-slate-300">
                      <SparklesIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-300" />
                      <span>
                        <strong className="text-white">Next step:</strong> Mention key TTL expiration and how you handle payload mismatches for the same key.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Role Strip */}
        <section className="border-b border-slate-200/80 bg-white py-5">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 sm:px-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Built for interviews in
            </span>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-slate-600">
              {roles.map((role) => (
                <span key={role} className="whitespace-nowrap">
                  {role}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
              Complete interview workspace
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-slate-950 sm:text-4xl">
              Everything you need to turn practice into offers.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Designed for students and job seekers who want realistic reps, honest evaluation, and measurable improvement instead of generic question lists.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 transition group-hover:bg-blue-600 group-hover:text-white group-hover:ring-blue-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-[17px] font-semibold tracking-tight text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                    {feature.description}
                  </p>
                  <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                    {feature.tag}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="dark-surface text-white">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-24">
            <div className="grid items-start gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-300">
                  How it works
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                  From blank page to interview-ready in three steps.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-300">
                  Every session is saved to your personal account so you can practice continuously and watch your score climb.
                </p>
                <Link
                  href={primaryHref}
                  className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-blue-50"
                >
                  {user ? "Go to dashboard" : "Create free account"}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>

              <div className="space-y-4 lg:col-span-7">
                {steps.map((step) => (
                  <div
                    key={step.number}
                    className="flex gap-5 rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition hover:border-white/20 hover:bg-white/[0.06]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 font-mono text-sm font-bold text-blue-200 ring-1 ring-blue-400/30">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-white">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 px-6 py-14 text-center sm:px-12">
            <h2 className="text-3xl font-bold tracking-[-0.03em] text-slate-950 sm:text-4xl">
              Ready for your next mock interview?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-base text-slate-600">
              Start a tailored session in seconds, get scored AI feedback on every response, and track your real growth over time.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href={primaryHref}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-blue-600 px-7 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
              >
                {primaryLabel}
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              {!user && (
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center rounded-xl border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Log in
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row sm:px-8">
          <BrandLogo />
          <p className="text-sm text-slate-500">
            AI-powered interview preparation built with Next.js, PostgreSQL &amp; Prisma.
          </p>
          <p className="text-xs text-slate-400">© 2026 Intervexa</p>
        </div>
      </footer>
    </div>
  );
}
