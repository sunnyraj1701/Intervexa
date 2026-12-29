import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getUserAnalytics } from "@/lib/analytics";
import AppShell from "@/components/app-shell";
import DeleteSessionButton from "@/components/delete-session-button";
import {
  ArrowRightIcon,
  AwardIcon,
  CheckCircleIcon,
  HistoryIcon,
  PlusIcon,
  SparklesIcon,
  TargetIcon,
  TrendingUpIcon,
} from "@/components/icons";
import { DimensionBars, ScoreTrendChart } from "@/components/score-visuals";
import { formatShortDate, getStatusLabel } from "@/lib/types";

export const dynamic = "force-dynamic";

function StatusBadge({ status }: { status: string }) {
  const meta = getStatusLabel(status);
  const styles =
    meta.tone === "emerald"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
      : meta.tone === "blue"
        ? "bg-blue-50 text-blue-700 ring-blue-200"
        : "bg-slate-100 text-slate-600 ring-slate-200";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${styles}`}>
      {meta.label}
    </span>
  );
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const analytics = await getUserAnalytics(user.id);
  const firstName = user.name.trim().split(/\s+/)[0] || user.name;
  const recentSessions = analytics.sessions.slice(0, 6);

  return (
    <AppShell user={user}>
      <div className="space-y-8 animate-fade-up">
        {/* Welcome Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
              Practice workspace
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-[-0.03em] text-slate-950">
              Welcome back, {firstName}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Track your interview readiness, launch AI mock sessions, and sharpen weak spots.
            </p>
          </div>
          <Link
            href="/interviews/new"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <PlusIcon className="h-4 w-4" />
            New mock interview
          </Link>
        </section>

        {/* KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Performance metrics">
          <div className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total sessions</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <HistoryIcon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950 tabular-nums">
              {analytics.totalSessions}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {analytics.completedSessions} completed · {analytics.inProgressSessions} active
            </p>
          </div>

          <div className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Average score</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <TargetIcon className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight text-slate-950 tabular-nums">
                {analytics.averageScore !== null ? `${analytics.averageScore}` : "—"}
              </p>
              {analytics.averageScore !== null && (
                <span className="text-sm font-medium text-slate-400">/100</span>
              )}
              {analytics.scoreDelta !== null && (
                <span
                  className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                    analytics.scoreDelta >= 0
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {analytics.scoreDelta >= 0 ? "+" : ""}
                  {analytics.scoreDelta}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {analytics.evaluatedAnswers} AI-evaluated {analytics.evaluatedAnswers === 1 ? "answer" : "answers"}
            </p>
          </div>

          <div className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Questions answered</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <CheckCircleIcon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950 tabular-nums">
              {analytics.answeredQuestions}
              <span className="ml-1 text-base font-medium text-slate-400">
                / {analytics.totalQuestions}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {analytics.totalQuestions > 0
                ? `${Math.round((analytics.answeredQuestions / analytics.totalQuestions) * 100)}% completion rate`
                : "Start a session to begin"}
            </p>
          </div>

          <div className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Personal best</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <AwardIcon className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <p className="text-3xl font-bold tracking-tight text-slate-950 tabular-nums">
                {analytics.bestScore !== null ? `${analytics.bestScore}` : "—"}
              </p>
              {analytics.bestScore !== null && (
                <span className="text-sm font-medium text-slate-400">/100</span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {analytics.bestScore !== null ? "Highest single-answer score" : "Request feedback to score"}
            </p>
          </div>
        </section>

        {/* Main Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left column: Trend & Recent */}
          <div className="space-y-6 lg:col-span-8">
            {/* Score Trend */}
            <section className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Score progression</h2>
                  <p className="text-xs text-slate-500">Average AI evaluation score across recent sessions</p>
                </div>
                <Link
                  href="/analytics"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Full analytics
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
              <ScoreTrendChart data={analytics.trend} />
            </section>

            {/* Recent Sessions */}
            <section className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Recent sessions</h2>
                  <p className="text-xs text-slate-500">Pick up where you left off or review past feedback</p>
                </div>
                {analytics.sessions.length > 0 && (
                  <Link
                    href="/history"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    View all ({analytics.sessions.length})
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              {recentSessions.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {recentSessions.map((session) => {
                    const pct =
                      session.totalQuestions > 0
                        ? Math.round((session.answeredQuestions / session.totalQuestions) * 100)
                        : 0;
                    return (
                      <div
                        key={session.id}
                        className="group flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <Link
                          href={`/interviews/${session.id}`}
                          className="min-w-0 flex-1"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue-600">
                              {session.role}
                            </span>
                            <StatusBadge status={session.status} />
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                            <span>{formatShortDate(session.createdAt)}</span>
                            <span>·</span>
                            <span className="tabular-nums">
                              {session.answeredQuestions}/{session.totalQuestions} answered
                            </span>
                            <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-slate-100 sm:block">
                              <div
                                className={`h-full rounded-full ${
                                  pct === 100 ? "bg-emerald-500" : "bg-blue-600"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </Link>

                        <div className="flex items-center gap-2.5">
                          {session.score !== null ? (
                            <span className="inline-flex min-w-[60px] items-center justify-center rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white tabular-nums">
                              {session.score}/100
                            </span>
                          ) : (
                            <span className="inline-flex min-w-[60px] items-center justify-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                              Unscored
                            </span>
                          )}
                          <Link
                            href={`/interviews/${session.id}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                          >
                            {session.status === "completed" ? "Review" : "Continue"}
                          </Link>
                          <DeleteSessionButton interviewId={session.id} compact />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <SparklesIcon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-slate-900">
                    Start your first mock interview
                  </h3>
                  <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
                    Choose a role, set difficulty, and get AI-tailored questions ready in seconds.
                  </p>
                  <Link
                    href="/interviews/new"
                    className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                    Configure session
                  </Link>
                </div>
              )}
            </section>
          </div>

          {/* Right column: Quick Start & Rubric */}
          <div className="space-y-6 lg:col-span-4">
            {/* Quick launcher card */}
            <section className="dark-surface rounded-2xl p-6 text-white shadow-md">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-blue-200">
                <SparklesIcon className="h-3.5 w-3.5" />
                AI Interview Studio
              </div>
              <h2 className="mt-4 text-lg font-bold tracking-tight">
                Ready for another rep?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                Customize role, technical vs. behavioral focus, difficulty, and specific skills.
              </p>
              <Link
                href="/interviews/new"
                className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-slate-950 transition hover:bg-blue-50"
              >
                Launch new session
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </section>

            {/* Competency Breakdown */}
            <section className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex items-center gap-2">
                <TrendingUpIcon className="h-4 w-4 text-blue-600" />
                <h2 className="text-base font-semibold text-slate-900">Skill rubric</h2>
              </div>
              {analytics.dimensions ? (
                <DimensionBars dimensions={analytics.dimensions} compact />
              ) : (
                <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-xs leading-relaxed text-slate-500">
                  Evaluate an answer with AI feedback to see your average scores across technical depth, clarity, structure, and relevance.
                </p>
              )}
            </section>

            {/* Quick insights */}
            {(analytics.topStrengths.length > 0 || analytics.topImprovements.length > 0) && (
              <section className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-semibold text-slate-900">Latest coaching focus</h2>
                {analytics.topImprovements.length > 0 && (
                  <div className="mt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                      Next priorities
                    </p>
                    <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-600">
                      {analytics.topImprovements.slice(0, 2).map((item, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {analytics.topStrengths.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                      Consistent strengths
                    </p>
                    <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-600">
                      {analytics.topStrengths.slice(0, 2).map((item, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
