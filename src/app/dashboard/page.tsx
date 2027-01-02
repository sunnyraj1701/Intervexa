import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  History,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getUserAnalytics } from "@/lib/analytics";
import AppShell from "@/components/app-shell";
import DeleteSessionButton from "@/components/delete-session-button";
import { DimensionBars, ScoreTrendChart } from "@/components/score-visuals";
import { formatShortDate, getStatusLabel } from "@/lib/types";

export const dynamic = "force-dynamic";

function StatusBadge({ status }: { status: string }) {
  const meta = getStatusLabel(status);
  const styles =
    meta.tone === "emerald"
      ? "bg-[#E9F8F0] text-[#008F46] border-[#B7E7CD]"
      : meta.tone === "blue"
        ? "bg-[#F6F8FA] text-[#101820] border-[#D1D5DB]"
        : "bg-[#F6F8FA] text-[#64748B] border-[#E5E7EB]";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles}`}>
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
      <div className="space-y-8">
        {/* Welcome Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#008F46]">
              Practice workspace
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-[-0.03em] text-[#101820]">
              Welcome back, {firstName}
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Track your interview readiness, launch AI mock sessions, and sharpen weak spots.
            </p>
          </div>
          <Link
            href="/interviews/new"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#00B85C] px-5 text-sm font-semibold text-white transition hover:bg-[#008F46] active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            New mock interview
          </Link>
        </section>

        {/* KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Performance metrics">
          <div className="card-surface rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B]">Total sessions</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#B7E7CD] bg-[#E9F8F0] text-[#008F46]">
                <History className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-[#101820] tabular-nums">
              {analytics.totalSessions}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {analytics.completedSessions} completed · {analytics.inProgressSessions} active
            </p>
          </div>

          <div className="card-surface rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B]">Average score</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#B7E7CD] bg-[#E9F8F0] text-[#008F46]">
                <Target className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight text-[#101820] tabular-nums">
                {analytics.averageScore !== null ? `${analytics.averageScore}` : "—"}
              </p>
              {analytics.averageScore !== null && (
                <span className="text-sm font-medium text-[#64748B]">/100</span>
              )}
              {analytics.scoreDelta !== null && (
                <span
                  className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                    analytics.scoreDelta >= 0
                      ? "bg-[#E9F8F0] text-[#008F46]"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {analytics.scoreDelta >= 0 ? "+" : ""}
                  {analytics.scoreDelta}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              {analytics.evaluatedAnswers} AI-evaluated {analytics.evaluatedAnswers === 1 ? "answer" : "answers"}
            </p>
          </div>

          <div className="card-surface rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B]">Questions answered</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#B7E7CD] bg-[#E9F8F0] text-[#008F46]">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-[#101820] tabular-nums">
              {analytics.answeredQuestions}
              <span className="ml-1 text-base font-medium text-[#64748B]">
                / {analytics.totalQuestions}
              </span>
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {analytics.totalQuestions > 0
                ? `${Math.round((analytics.answeredQuestions / analytics.totalQuestions) * 100)}% completion rate`
                : "Start a session to begin"}
            </p>
          </div>

          <div className="card-surface rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B]">Personal best</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#B7E7CD] bg-[#E9F8F0] text-[#008F46]">
                <Award className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <p className="text-3xl font-bold tracking-tight text-[#101820] tabular-nums">
                {analytics.bestScore !== null ? `${analytics.bestScore}` : "—"}
              </p>
              {analytics.bestScore !== null && (
                <span className="text-sm font-medium text-[#64748B]">/100</span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              {analytics.bestScore !== null ? "Highest single-answer score" : "Request feedback to score"}
            </p>
          </div>
        </section>

        {/* Main Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Score Trend */}
            <section className="card-surface rounded-xl p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-[#101820]">Score progression</h2>
                  <p className="text-xs text-[#64748B]">Average AI evaluation score across recent sessions</p>
                </div>
                <Link
                  href="/analytics"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#008F46] hover:text-[#00B85C]"
                >
                  Full analytics
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <ScoreTrendChart data={analytics.trend} />
            </section>

            {/* Recent Sessions */}
            <section className="card-surface rounded-xl p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[#101820]">Recent sessions</h2>
                  <p className="text-xs text-[#64748B]">Pick up where you left off or review past feedback</p>
                </div>
                {analytics.sessions.length > 0 && (
                  <Link
                    href="/history"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#008F46] hover:text-[#00B85C]"
                  >
                    View all ({analytics.sessions.length})
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              {recentSessions.length > 0 ? (
                <div className="divide-y divide-[#E5E7EB]">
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
                        <Link href={`/interviews/${session.id}`} className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-semibold text-[#101820] group-hover:text-[#008F46]">
                              {session.role}
                            </span>
                            <StatusBadge status={session.status} />
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                            <span>{formatShortDate(session.createdAt)}</span>
                            <span>·</span>
                            <span className="tabular-nums">
                              {session.answeredQuestions}/{session.totalQuestions} answered
                            </span>
                            <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-[#F6F8FA] border border-[#E5E7EB] sm:block">
                              <div
                                className="h-full rounded-full bg-[#00B85C]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </Link>

                        <div className="flex items-center gap-2.5">
                          {session.score !== null ? (
                            <span className="inline-flex min-w-[64px] items-center justify-center rounded-lg bg-[#111827] px-2.5 py-1 text-xs font-bold text-[#00B85C] tabular-nums">
                              {session.score}/100
                            </span>
                          ) : (
                            <span className="inline-flex min-w-[64px] items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F6F8FA] px-2.5 py-1 text-xs font-medium text-[#64748B]">
                              Unscored
                            </span>
                          )}
                          <Link
                            href={`/interviews/${session.id}`}
                            className="inline-flex h-8 items-center rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-semibold text-[#101820] transition hover:border-[#00B85C] hover:text-[#008F46]"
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
                <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-[#F6F8FA] px-6 py-10 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-[#B7E7CD] bg-[#E9F8F0] text-[#008F46]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-[#101820]">
                    Start your first mock interview
                  </h3>
                  <p className="mx-auto mt-1 max-w-sm text-xs text-[#64748B]">
                    Choose a role, set difficulty, and get AI-tailored questions ready in seconds.
                  </p>
                  <Link
                    href="/interviews/new"
                    className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#00B85C] px-4 text-xs font-semibold text-white transition hover:bg-[#008F46]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Configure session
                  </Link>
                </div>
              )}
            </section>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <section className="rounded-xl border border-[#1F2937] bg-[#111827] p-6 text-white">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#00B85C]/40 bg-[#00B85C]/15 px-2.5 py-1 text-[11px] font-semibold text-[#34D399]">
                <Sparkles className="h-3.5 w-3.5" />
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
                className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#00B85C] text-sm font-semibold text-white transition hover:bg-[#008F46]"
              >
                Launch new session
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>

            <section className="card-surface rounded-xl p-6">
              <div className="mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#00B85C]" />
                <h2 className="text-base font-semibold text-[#101820]">Skill rubric</h2>
              </div>
              {analytics.dimensions ? (
                <DimensionBars dimensions={analytics.dimensions} compact />
              ) : (
                <p className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F6F8FA] px-4 py-6 text-center text-xs leading-relaxed text-[#64748B]">
                  Evaluate an answer with AI feedback to see your average scores across technical depth, clarity, structure, and relevance.
                </p>
              )}
            </section>

            {(analytics.topStrengths.length > 0 || analytics.topImprovements.length > 0) && (
              <section className="card-surface rounded-xl p-6">
                <h2 className="text-base font-semibold text-[#101820]">Latest coaching focus</h2>
                {analytics.topImprovements.length > 0 && (
                  <div className="mt-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                      Next priorities
                    </p>
                    <ul className="mt-2 space-y-2 text-xs leading-relaxed text-[#64748B]">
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
                  <div className="mt-4 border-t border-[#E5E7EB] pt-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#008F46]">
                      Consistent strengths
                    </p>
                    <ul className="mt-2 space-y-2 text-xs leading-relaxed text-[#64748B]">
                      {analytics.topStrengths.slice(0, 2).map((item, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00B85C]" />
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
