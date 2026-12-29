import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getUserAnalytics } from "@/lib/analytics";
import AppShell from "@/components/app-shell";
import {
  AlertCircleIcon,
  AwardIcon,
  CheckCircleIcon,
  PlusIcon,
  TargetIcon,
} from "@/components/icons";
import { DimensionBars, ScoreRing, ScoreTrendChart } from "@/components/score-visuals";
import { getScoreLabel } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const analytics = await getUserAnalytics(user.id);
  const overallLabel = analytics.averageScore !== null ? getScoreLabel(analytics.averageScore) : null;

  const diffColors = {
    easy: { label: "Foundational", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200", bar: "bg-emerald-500" },
    medium: { label: "Intermediate", badge: "bg-amber-50 text-amber-700 ring-amber-200", bar: "bg-amber-500" },
    hard: { label: "Senior / Hard", badge: "bg-rose-50 text-rose-700 ring-rose-200", bar: "bg-rose-500" },
  };

  return (
    <AppShell user={user}>
      <div className="space-y-8 animate-fade-up">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
              Insights
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-[-0.03em] text-slate-950">
              Performance analytics
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Measure strengths, uncover weak dimensions, and track how your scores evolve across interviews.
            </p>
          </div>
          <Link
            href="/interviews/new"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <PlusIcon className="h-4 w-4" />
            Practice again
          </Link>
        </section>

        {/* Hero Summary */}
        <section className="dark-surface rounded-2xl p-6 text-white shadow-md sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-6">
              {analytics.averageScore !== null ? (
                <ScoreRing score={analytics.averageScore} size={104} strokeWidth={9} dark />
              ) : (
                <div className="flex h-[104px] w-[104px] flex-col items-center justify-center rounded-full border-4 border-white/15 bg-white/5 text-center">
                  <span className="text-xl font-bold text-slate-300">—</span>
                  <span className="text-[10px] text-slate-400">no data</span>
                </div>
              )}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                  Overall readiness
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight">
                  {overallLabel ? `${overallLabel.label} performance` : "Evaluate answers to unlock your score"}
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-slate-300">
                  {analytics.evaluatedAnswers > 0
                    ? `Based on ${analytics.evaluatedAnswers} AI-evaluated ${analytics.evaluatedAnswers === 1 ? "response" : "responses"} across ${analytics.totalSessions} practice ${analytics.totalSessions === 1 ? "session" : "sessions"}.`
                    : "Save answers inside any mock interview and run AI evaluation to generate your rubric breakdown."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
              <div>
                <p className="text-[11px] font-medium text-slate-400">Best score</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  {analytics.bestScore ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-400">Answered</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">{analytics.answeredQuestions}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-400">Sessions</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">{analytics.totalSessions}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Chart & Rubric */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <h2 className="text-base font-semibold text-slate-900">Score trend</h2>
            <p className="mb-5 text-xs text-slate-500">Your last 12 scored interview sessions over time</p>
            <ScoreTrendChart data={analytics.trend} />
          </section>

          <section className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="mb-5 flex items-center gap-2">
              <TargetIcon className="h-4 w-4 text-blue-600" />
              <div>
                <h2 className="text-base font-semibold text-slate-900">Competency rubric</h2>
                <p className="text-xs text-slate-500">Average across all evaluated answers</p>
              </div>
            </div>
            {analytics.dimensions ? (
              <DimensionBars dimensions={analytics.dimensions} />
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-500">
                No rubric scores yet. Request AI feedback on a saved answer to populate this chart.
              </div>
            )}
          </section>
        </div>

        {/* Difficulty & Role Breakdown */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="text-base font-semibold text-slate-900">By difficulty</h2>
            <p className="mb-4 text-xs text-slate-500">Question exposure and average score by level</p>
            <div className="space-y-3.5">
              {analytics.difficultyBreakdown.map((bucket) => {
                const meta = diffColors[bucket.difficulty];
                return (
                  <div
                    key={bucket.difficulty}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${meta.badge}`}>
                        {meta.label}
                      </span>
                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {bucket.averageScore !== null ? `${bucket.averageScore}/100` : "—"}
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                      <div
                        className={`h-full rounded-full ${meta.bar}`}
                        style={{ width: `${bucket.averageScore ?? 0}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-500 tabular-nums">
                      {bucket.count} questions · {bucket.evaluated} evaluated
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <h2 className="text-base font-semibold text-slate-900">By target role</h2>
            <p className="mb-4 text-xs text-slate-500">Readiness summary across roles you have practiced</p>
            {analytics.roleBreakdown.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      <th className="pb-3 pr-4">Role</th>
                      <th className="pb-3 px-3 text-right">Sessions</th>
                      <th className="pb-3 px-3 text-right">Completion</th>
                      <th className="pb-3 pl-3 text-right">Avg score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analytics.roleBreakdown.map((row) => {
                      const completion =
                        row.totalQuestions > 0
                          ? Math.round((row.answeredQuestions / row.totalQuestions) * 100)
                          : 0;
                      return (
                        <tr key={row.role}>
                          <td className="py-3.5 pr-4 font-semibold text-slate-900">{row.role}</td>
                          <td className="py-3.5 px-3 text-right tabular-nums text-slate-600">
                            {row.sessions}
                          </td>
                          <td className="py-3.5 px-3 text-right tabular-nums text-slate-600">
                            {completion}%
                          </td>
                          <td className="py-3.5 pl-3 text-right">
                            {row.averageScore !== null ? (
                              <span className="inline-flex rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 tabular-nums">
                                {row.averageScore}/100
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center text-xs text-slate-500">
                Your practiced roles will appear here once you start a mock interview.
              </div>
            )}
          </section>
        </div>

        {/* Personalized Feedback Themes */}
        <div className="grid gap-6 md:grid-cols-2">
          <section className="brand-card-shadow rounded-2xl border border-emerald-200/70 bg-white p-6">
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircleIcon className="h-5 w-5" />
              <h2 className="text-base font-semibold text-slate-900">Your strengths</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">Recurring positive signals from your AI reviews</p>
            {analytics.topStrengths.length > 0 ? (
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700">
                {analytics.topStrengths.map((item, idx) => (
                  <li key={idx} className="flex gap-2.5 rounded-xl bg-emerald-50/60 p-3">
                    <AwardIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-xs text-slate-500">
                Complete an AI evaluation to start collecting strength highlights.
              </p>
            )}
          </section>

          <section className="brand-card-shadow rounded-2xl border border-amber-200/70 bg-white p-6">
            <div className="flex items-center gap-2 text-amber-600">
              <AlertCircleIcon className="h-5 w-5" />
              <h2 className="text-base font-semibold text-slate-900">Focus areas to improve</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">High-impact gaps to address in your next session</p>
            {analytics.topImprovements.length > 0 ? (
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700">
                {analytics.topImprovements.map((item, idx) => (
                  <li key={idx} className="flex gap-2.5 rounded-xl bg-amber-50/60 p-3">
                    <TargetIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-xs text-slate-500">
                Complete an AI evaluation to surface tailored improvement suggestions.
              </p>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
