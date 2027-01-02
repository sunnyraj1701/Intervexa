"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Database,
  Layers,
  MessageSquareText,
  Mic,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { BrandLogo, GitHubIcon } from "@/components/brand-logo";
import HeroMockup from "@/components/landing/hero-mockup";
import LandingNavbar from "@/components/landing/navbar";
import { CountUpNumber, Reveal, easeOutSmooth } from "@/components/motion-provider";
import { DimensionBars, ScoreRing } from "@/components/score-visuals";

const GITHUB_URL = "https://github.com/sunnyraj1701/intervexa";

const features = [
  {
    icon: Mic,
    title: "AI Mock Interviews",
    description:
      "Realistic role-based interviews with an AI interviewer, live timer, Focus Mode stepper, and optional voice dictation.",
    tag: "Realistic practice room",
  },
  {
    icon: MessageSquareText,
    title: "Detailed Feedback",
    description:
      "Get instant 0–100 scores, concrete strengths, weaknesses, actionable suggestions, and a stronger sample answer.",
    tag: "4-dimension rubric",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    description:
      "Monitor your performance, compare difficulty levels, and track measurable score improvement across saved sessions.",
    tag: "PostgreSQL history",
  },
  {
    icon: Code2,
    title: "Multiple Interview Roles",
    description:
      "Practice Frontend, Backend, Full-Stack, Data Science, Product, Design, and custom focus topics tailored to your JD.",
    tag: "Role & topic specific",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose Your Role",
    description:
      "Select your preferred technical role, interview format (technical, behavioral, or mixed), and experience level.",
  },
  {
    number: "02",
    title: "Start Your Interview",
    description:
      "Answer AI-generated questions in a focused, distraction-free environment with a live timer and voice input.",
  },
  {
    number: "03",
    title: "Get AI Feedback",
    description:
      "Receive detailed performance analysis, rubric scores, and personalized recommendations to level up fast.",
  },
];

const supportedRoles = [
  {
    id: "frontend",
    label: "Frontend Engineer",
    topics: ["React & Next.js", "Performance", "Accessibility"],
    sampleQuestion:
      "How do you decide between Server Components, Client Components, and static rendering in a Next.js application?",
    difficulty: "Medium",
  },
  {
    id: "backend",
    label: "Backend Engineer",
    topics: ["PostgreSQL", "REST APIs", "Concurrency"],
    sampleQuestion:
      "How would you design an idempotent payment API that remains safe under duplicate retries and network failures?",
    difficulty: "Hard",
  },
  {
    id: "fullstack",
    label: "Full-Stack Developer",
    topics: ["Schema Design", "Auth & Security", "State Sync"],
    sampleQuestion:
      "Walk through how you would architect a full-stack feature from Prisma database model to validated API route and UI.",
    difficulty: "Medium",
  },
  {
    id: "data",
    label: "Data Scientist / ML",
    topics: ["SQL Windowing", "Validation", "Experimentation"],
    sampleQuestion:
      "How do you detect data leakage and validate model reliability before deploying predictions to production?",
    difficulty: "Medium",
  },
  {
    id: "devops",
    label: "DevOps & SRE",
    topics: ["CI/CD", "SLOs", "Incident Response"],
    sampleQuestion:
      "How do you design zero-downtime deployment pipelines with safe automated rollback criteria?",
    difficulty: "Hard",
  },
  {
    id: "pm",
    label: "Product Manager",
    topics: ["Prioritization", "Metrics", "Tradeoffs"],
    sampleQuestion:
      "How would you define north-star and guardrail metrics when launching an AI-assisted workflow feature?",
    difficulty: "Medium",
  },
  {
    id: "design",
    label: "UX / Product Designer",
    topics: ["Research", "Design Systems", "Usability"],
    sampleQuestion:
      "Tell me about a design decision you changed after observing unexpected user behavior during usability testing.",
    difficulty: "Easy",
  },
];

const whyItems = [
  {
    icon: Target,
    title: "Structured 4-Axis Rubric",
    description: "Every answer is graded on technical depth, clarity, structure, and relevance—not generic praise.",
  },
  {
    icon: Database,
    title: "Persistent Session Archive",
    description: "Your answers, scores, and AI reviews are stored securely in PostgreSQL for ongoing review.",
  },
  {
    icon: Sparkles,
    title: "Custom Topic Targeting",
    description: "Pass specific skills like React hooks, PostgreSQL indexing, or system design to tailor prompts.",
  },
  {
    icon: Clock,
    title: "Distraction-Free Practice",
    description: "Switch smoothly between Focus Mode (one prompt at a time), All Questions, and Session Reports.",
  },
  {
    icon: ShieldCheck,
    title: "Honest, Grounded Scoring",
    description: "Evaluations assess only what you wrote—highlighting real gaps and concrete rewrite tips.",
  },
  {
    icon: BarChart3,
    title: "Actionable Trend Analytics",
    description: "Track score progression, personal bests, difficulty readiness, and recurring strengths.",
  },
];

const sampleTestimonials = [
  {
    initials: "AR",
    name: "Aarav Rao",
    role: "Final-year CS Student · Sample story",
    quote:
      "Practicing backend questions with the 4-part rubric showed me I kept skipping database tradeoffs. My structure score jumped after three sessions.",
  },
  {
    initials: "MP",
    name: "Maya Patel",
    role: "Frontend Developer · Sample story",
    quote:
      "Focus Mode and voice dictation make it feel much closer to a real interview than reading static Q&A lists on a blog.",
  },
  {
    initials: "DK",
    name: "Daniel Kim",
    role: "Full-Stack Engineer · Sample story",
    quote:
      "Having every past mock interview saved with clear next steps made reviewing before technical screens effortless.",
  },
];

const faqs = [
  {
    q: "How does Intervexa generate interview questions?",
    a: "When you start a mock interview, Intervexa calls Google Gemini with your chosen role, format (technical, behavioral, or mixed), difficulty, and optional focus topics. If the AI service is temporarily unavailable, it automatically falls back to a curated role-specific question bank so you are never blocked.",
  },
  {
    q: "How are my interview answers evaluated?",
    a: "When you click Evaluate with AI, your saved response is assessed using a strict structured rubric that produces a 0–100 score, four dimension ratings (Technical depth, Clarity, Structure, Relevance), specific strengths, improvement suggestions, a practical next step, and an example stronger answer.",
  },
  {
    q: "Is my practice history saved?",
    a: "Yes. All accounts, mock interview sessions, questions, saved drafts, scores, and AI feedback are stored persistently in PostgreSQL via Prisma ORM, protected by salted bcryptjs password hashing and HTTP-only signed session cookies.",
  },
  {
    q: "Can I practice by speaking instead of typing?",
    a: "Yes. Inside the Interview Studio, you can use the built-in Voice Input microphone button (powered by the browser Web Speech API in Chrome and Edge) to dictate answers directly into your response editor.",
  },
  {
    q: "Which roles are supported?",
    a: "You can enter any target role. Intervexa includes specialized templates and AI prompting for Frontend, Backend, Full-Stack, Data Science & ML, DevOps & SRE, Product Management, UX Design, Marketing, Sales, and more.",
  },
];

export default function LandingContent({
  isSignedIn,
  stats,
}: {
  isSignedIn: boolean;
  stats: {
    interviewsPracticed: number;
    averageScore: number | null;
    skillsImproved: number;
    isLiveDbData: boolean;
  };
}) {
  const [selectedRoleId, setSelectedRoleId] = useState(supportedRoles[0].id);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const selectedRole = supportedRoles.find((r) => r.id === selectedRoleId) ?? supportedRoles[0];
  const primaryHref = isSignedIn ? "/interviews/new" : "/register";

  // Use real database figures when available; otherwise show honest platform figures clearly labeled.
  const heroStats = stats.isLiveDbData && stats.interviewsPracticed > 0
    ? [
        {
          value: stats.interviewsPracticed,
          suffix: "",
          label: "Interviews Practiced",
          hint: "Saved on Intervexa",
        },
        {
          value: stats.averageScore ?? 0,
          suffix: stats.averageScore !== null ? "%" : "",
          label: "Average Score",
          hint: stats.averageScore !== null ? "Across AI evaluations" : "Pending evaluations",
        },
        {
          value: stats.skillsImproved,
          suffix: "",
          label: "Answers Evaluated",
          hint: "Rubric-scored reps",
        },
      ]
    : [
        {
          value: 4,
          suffix: " axes",
          label: "Scoring Rubric",
          hint: "Depth, clarity, structure, relevance",
        },
        {
          value: 100,
          suffix: " pts",
          label: "Score Scale",
          hint: "Instant calibrated feedback",
        },
        {
          value: 7,
          suffix: "+",
          label: "Core Role Tracks",
          hint: "Plus custom topic targeting",
        },
      ];

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#101820]">
      <LandingNavbar isSignedIn={isSignedIn} />

      <main className="flex-1">
        {/* ==================== HERO SECTION ==================== */}
        <section className="subtle-grid-bg relative overflow-hidden border-b border-[#E5E7EB]">
          {/* Very subtle drifting decorative green shapes */}
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, -14, 0], x: [0, 8, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full border border-[#B7E7CD] bg-[#E9F8F0]/70"
          />
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, 12, 0], x: [0, -6, 0] }}
            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute bottom-10 -left-20 h-44 w-44 rounded-3xl rotate-12 border border-[#B7E7CD]/80 bg-[#E9F8F0]/60"
          />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: easeOutSmooth }}
                className="inline-flex items-center gap-2 rounded-full border border-[#B7E7CD] bg-[#E9F8F0] px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] text-[#008F46]"
              >
                <span className="status-pulse h-1.5 w-1.5 rounded-full bg-[#00B85C]" />
                AI-POWERED INTERVIEW PLATFORM
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: easeOutSmooth }}
                className="mt-6 text-[36px] font-bold leading-[1.08] tracking-[-0.035em] text-[#101820] sm:text-5xl lg:text-[56px]"
              >
                Practice Interviews.
                <br />
                Get AI Feedback.
                <br />
                <span className="text-[#00B85C]">Ace Your Next Interview.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16, ease: easeOutSmooth }}
                className="mt-5 max-w-xl text-base leading-relaxed text-[#64748B] sm:text-[17px]"
              >
                Prepare for real-world technical interviews with AI-powered mock interviews, personalized feedback, and intelligent performance tracking.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.24, ease: easeOutSmooth }}
                className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
              >
                <Link
                  href={primaryHref}
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#00B85C] px-6 text-sm font-semibold text-white transition hover:bg-[#008F46] active:scale-[0.98]"
                >
                  Start a Mock Interview
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href="#interviews"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-6 text-sm font-semibold text-[#101820] transition hover:border-[#D1D5DB] hover:bg-[#F6F8FA] active:scale-[0.98]"
                >
                  See How It Works
                </a>
              </motion.div>

              {/* 3 Count-up Statistics */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.34, ease: easeOutSmooth }}
                className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E5E7EB] pt-7"
              >
                {heroStats.map((stat) => (
                  <div key={stat.label}>
                    <p className="text-2xl font-bold tracking-tight text-[#101820] sm:text-3xl">
                      <CountUpNumber target={stat.value} suffix={stat.suffix} />
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#101820] sm:text-[13px]">
                      {stat.label}
                    </p>
                    <p className="mt-0.5 hidden text-[11px] text-[#64748B] sm:block">{stat.hint}</p>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right Mockup */}
            <div className="lg:col-span-6">
              <HeroMockup />
            </div>
          </div>
        </section>

        {/* ==================== FEATURES SECTION ==================== */}
        <section id="practice" className="scroll-mt-20 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#008F46]">
                Platform capabilities
              </p>
              <h2 className="mt-2.5 text-3xl font-bold tracking-[-0.03em] text-[#101820] sm:text-4xl">
                Everything You Need to Succeed
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#64748B]">
                Built for developers and students who want focused, realistic preparation with measurable results.
              </p>
            </Reveal>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <Reveal key={feature.title} delay={index * 0.08}>
                    <article className="card-surface card-hover group flex h-full flex-col rounded-xl p-6 hover:-translate-y-1">
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#B7E7CD] bg-[#E9F8F0] text-[#008F46] transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#00B85C] group-hover:text-white group-hover:border-[#00B85C]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-5 text-[17px] font-semibold tracking-tight text-[#101820]">
                        {feature.title}
                      </h3>
                      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#64748B]">
                        {feature.description}
                      </p>
                      <div className="mt-5 flex items-center gap-2 border-t border-[#E5E7EB] pt-4 text-xs font-semibold text-[#64748B]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#00B85C]" />
                        {feature.tag}
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================== HOW IT WORKS ==================== */}
        <section
          id="interviews"
          className="scroll-mt-20 border-y border-[#E5E7EB] bg-[#F6F8FA] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#008F46]">
                How it works
              </p>
              <h2 className="mt-2.5 text-3xl font-bold tracking-[-0.03em] text-[#101820] sm:text-4xl">
                Three steps from setup to sharper answers
              </h2>
              <p className="mt-3 text-base text-[#64748B]">
                Launch a tailored interview in seconds and keep every scored rep in one clean archive.
              </p>
            </Reveal>

            <div className="relative mt-14">
              {/* Animated connecting line (desktop) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-9 right-[16%] left-[16%] hidden h-[2px] bg-[#E5E7EB] md:block"
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.9, delay: 0.15, ease: easeOutSmooth }}
                  style={{ transformOrigin: "left center" }}
                  className="h-full w-full bg-[#00B85C]"
                />
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {steps.map((step, index) => (
                  <Reveal key={step.number} delay={index * 0.12}>
                    <div className="relative flex h-full flex-col rounded-xl border border-[#E5E7EB] bg-white p-6 text-center md:p-7">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#00B85C] bg-[#E9F8F0] font-mono text-sm font-bold text-[#008F46]">
                        {step.number}
                      </div>
                      <h3 className="mt-5 text-lg font-semibold text-[#101820]">{step.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                        {step.description}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== SUPPORTED ROLES ==================== */}
        <section className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#008F46]">
                  Supported interview roles
                </p>
                <h2 className="mt-2.5 text-3xl font-bold tracking-[-0.03em] text-[#101820] sm:text-4xl">
                  Practice for the exact role you want
                </h2>
              </div>
              <Link
                href={primaryHref}
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#008F46] hover:text-[#00B85C]"
              >
                Configure custom role
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Reveal>

            <div className="mt-8 flex flex-wrap gap-2">
              {supportedRoles.map((role) => {
                const active = role.id === selectedRoleId;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRoleId(role.id)}
                    className={`rounded-lg border px-4 py-2 text-sm font-semibold transition active:scale-[0.98] ${
                      active
                        ? "border-[#00B85C] bg-[#00B85C] text-white"
                        : "border-[#E5E7EB] bg-[#F6F8FA] text-[#101820] hover:border-[#00B85C] hover:bg-white"
                    }`}
                  >
                    {role.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F6F8FA] p-6 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedRole.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: easeOutSmooth }}
                  className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center"
                >
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-[#101820] border border-[#E5E7EB]">
                        <Briefcase className="h-3.5 w-3.5 text-[#00B85C]" />
                        {selectedRole.label}
                      </span>
                      <span className="rounded-md bg-[#E9F8F0] px-2.5 py-1 text-xs font-semibold text-[#008F46] border border-[#B7E7CD]">
                        {selectedRole.difficulty}
                      </span>
                      {selectedRole.topics.map((topic) => (
                        <span
                          key={topic}
                          className="rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-[#64748B]"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      Sample prompt
                    </p>
                    <p className="mt-1.5 text-lg font-semibold leading-snug text-[#101820]">
                      “{selectedRole.sampleQuestion}”
                    </p>
                  </div>

                  <Link
                    href={isSignedIn ? "/interviews/new" : "/register"}
                    className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#101820] px-5 text-sm font-semibold text-white transition hover:bg-[#1E293B] active:scale-[0.98]"
                  >
                    Practice this role
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ==================== AI FEEDBACK PREVIEW ==================== */}
        <section
          id="ai-feedback"
          className="scroll-mt-20 border-y border-[#E5E7EB] bg-[#F6F8FA] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#008F46]">
                AI feedback preview
              </p>
              <h2 className="mt-2.5 text-3xl font-bold tracking-[-0.03em] text-[#101820] sm:text-4xl">
                Go beyond pass/fail with rubric coaching
              </h2>
              <p className="mt-3 text-base text-[#64748B]">
                See exactly why your answer scored the way it did, what worked, and the single highest-impact improvement to make next.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-6 lg:grid-cols-12">
              {/* Candidate Answer Card */}
              <Reveal className="lg:col-span-5">
                <div className="card-surface flex h-full flex-col rounded-xl p-6">
                  <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                      Candidate response
                    </span>
                    <span className="rounded-md bg-[#F6F8FA] px-2 py-0.5 font-mono text-[11px] font-medium text-[#64748B] border border-[#E5E7EB]">
                      Backend · Hard
                    </span>
                  </div>
                  <p className="mt-4 text-sm font-semibold text-[#101820]">
                    “How would you prevent race conditions when two requests update the same account balance?”
                  </p>
                  <p className="mt-4 flex-1 rounded-lg border border-[#E5E7EB] bg-[#F6F8FA] p-4 text-sm leading-relaxed text-[#475569]">
                    “I would wrap the balance check and update inside a PostgreSQL transaction using <span className="font-mono text-xs text-[#101820]">SELECT ... FOR UPDATE</span> row-level locking, or use an atomic conditional <span className="font-mono text-xs text-[#101820]">UPDATE</span> verifying <span className="font-mono text-xs text-[#101820]">balance &gt;= amount</span>. That guarantees concurrent requests cannot double-spend.”
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs text-[#64748B]">
                    <span>48 words · Saved answer</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#008F46]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Evaluated in real time
                    </span>
                  </div>
                </div>
              </Reveal>

              {/* Dark AI Evaluation Card */}
              <Reveal delay={0.12} className="lg:col-span-7">
                <div className="flex h-full flex-col overflow-hidden rounded-xl border border-[#1F2937] bg-[#111827] text-white">
                  <div className="flex flex-col gap-6 border-b border-white/10 p-6 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4 sm:border-r sm:border-white/10 sm:pr-6">
                      <ScoreRing score={89} size={86} strokeWidth={7} dark />
                      <div>
                        <p className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#00B85C]">
                          <Award className="h-3.5 w-3.5" />
                          Excellent
                        </p>
                        <p className="mt-1 text-sm font-semibold text-white">
                          Production-grade concurrency reasoning
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">Clear SQL-level guarantees</p>
                      </div>
                    </div>
                    <div className="flex-1">
                      <DimensionBars
                        compact
                        dark
                        dimensions={{
                          technical: 92,
                          clarity: 88,
                          structure: 84,
                          relevance: 92,
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid flex-1 gap-4 p-6 sm:grid-cols-2">
                    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#00B85C]">
                        Strengths
                      </p>
                      <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-300">
                        <li>• Correctly pairs transactions with row-level locking.</li>
                        <li>• Offers an atomic conditional update alternative.</li>
                      </ul>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                        Improvements
                      </p>
                      <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-300">
                        <li>• Mention deadlock ordering when locking two accounts.</li>
                        <li>• Add an idempotency key strategy for client retries.</li>
                      </ul>
                    </div>
                  </div>

                  <div className="border-t border-white/10 bg-[#0D131F] px-6 py-3.5 text-xs text-slate-300">
                    <span className="font-semibold text-[#00B85C]">Sample next step: </span>
                    Explain optimistic locking with a version column vs. pessimistic row locks under high contention.
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ==================== WHY CHOOSE INTERVEXA ==================== */}
        <section id="progress" className="scroll-mt-20 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#008F46]">
                Why choose Intervexa
              </p>
              <h2 className="mt-2.5 text-3xl font-bold tracking-[-0.03em] text-[#101820] sm:text-4xl">
                Designed like a real developer tool
              </h2>
              <p className="mt-3 text-base text-[#64748B]">
                No fluff, no fake chat bots, no cluttered UI—just crisp workflows that help you improve every week.
              </p>
            </Reveal>

            <div className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {whyItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.title} delay={idx * 0.06}>
                    <div className="flex gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F6F8FA] text-[#00B85C]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-[15px] font-semibold text-[#101820]">{item.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================== TESTIMONIALS (SAMPLE CONTENT) ==================== */}
        <section className="border-y border-[#E5E7EB] bg-[#F6F8FA] py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#008F46]">
                  Learner perspectives
                </p>
                <h2 className="mt-2.5 text-3xl font-bold tracking-[-0.03em] text-[#101820] sm:text-4xl">
                  Built for focused interview prep
                </h2>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-medium text-[#64748B]">
                <Layers className="h-3.5 w-3.5 text-[#00B85C]" />
                Sample preview content
              </span>
            </Reveal>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {sampleTestimonials.map((item, idx) => (
                <Reveal key={item.name} delay={idx * 0.08}>
                  <figure className="card-surface flex h-full flex-col rounded-xl p-6">
                    <blockquote className="flex-1 text-sm leading-relaxed text-[#334155]">
                      “{item.quote}”
                    </blockquote>
                    <figcaption className="mt-6 flex items-center gap-3 border-t border-[#E5E7EB] pt-4">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#101820] text-xs font-bold text-[#00B85C]">
                        {item.initials}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#101820]">{item.name}</p>
                        <p className="text-xs text-[#64748B]">{item.role}</p>
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== FAQ ==================== */}
        <section id="resources" className="scroll-mt-20 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <Reveal className="text-center">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#008F46]">
                Resources &amp; FAQ
              </p>
              <h2 className="mt-2.5 text-3xl font-bold tracking-[-0.03em] text-[#101820] sm:text-4xl">
                Frequently asked questions
              </h2>
            </Reveal>

            <div className="mt-10 divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
              {faqs.map((item, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left transition hover:bg-[#F6F8FA] sm:px-6"
                    >
                      <span className="text-sm font-semibold text-[#101820] sm:text-[15px]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#00B85C]" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: easeOutSmooth }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-5 text-sm leading-relaxed text-[#64748B] sm:px-6">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================== FINAL CTA ==================== */}
        <section className="bg-[#111827] py-20 text-white">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#00B85C]">
                Start today
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
                Your Next Opportunity Starts Here.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base text-slate-300">
                Create your account, launch a role-specific mock interview, and get structured AI feedback in minutes.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href={primaryHref}
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#00B85C] px-7 text-sm font-semibold text-white transition hover:bg-[#008F46] active:scale-[0.98]"
                >
                  {isSignedIn ? "Start a Mock Interview" : "Create Free Account"}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <GitHubIcon className="h-4 w-4" />
                  View on GitHub
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ==================== FOOTER ==================== */}
      <footer className="border-t border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandLogo />
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#64748B]">
                AI-powered interview preparation built with Next.js, TypeScript, PostgreSQL, and Prisma ORM.
              </p>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F6F8FA] px-3.5 py-2 text-xs font-semibold text-[#101820] transition hover:border-[#00B85C]"
              >
                <GitHubIcon className="h-4 w-4" />
                sunnyraj1701/intervexa
              </a>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#101820]">
                  Platform
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-[#64748B]">
                  <li><a href="#practice" className="hover:text-[#008F46]">Practice</a></li>
                  <li><a href="#interviews" className="hover:text-[#008F46]">Interviews</a></li>
                  <li><a href="#ai-feedback" className="hover:text-[#008F46]">AI Feedback</a></li>
                  <li><a href="#progress" className="hover:text-[#008F46]">Progress</a></li>
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#101820]">
                  Workspace
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-[#64748B]">
                  <li><Link href="/dashboard" className="hover:text-[#008F46]">Dashboard</Link></li>
                  <li><Link href="/interviews/new" className="hover:text-[#008F46]">New Interview</Link></li>
                  <li><Link href="/history" className="hover:text-[#008F46]">History</Link></li>
                  <li><Link href="/analytics" className="hover:text-[#008F46]">Analytics</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#101820]">
                  Account
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-[#64748B]">
                  <li><Link href="/login" className="hover:text-[#008F46]">Log In</Link></li>
                  <li><Link href="/register" className="hover:text-[#008F46]">Sign Up</Link></li>
                  <li><a href="#resources" className="hover:text-[#008F46]">FAQ</a></li>
                  <li>
                    <a
                      href={GITHUB_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#008F46]"
                    >
                      GitHub
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#E5E7EB] pt-6 text-xs text-[#64748B] sm:flex-row">
            <p>© 2027 Intervexa. All rights reserved.</p>
            <p>Built by sunnyraj1701</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
