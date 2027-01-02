import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle, Award, CheckCircle2, Plus, Target } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getUserAnalytics } from "@/lib/analytics";
import AppShell from "@/components/app-shell";
import { DimensionBars, ScoreRing, ScoreTrendChart } from "@/components/score-visuals";
import { getScoreLabel } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const analytics = await getUserAnalytics(user.id);
  const overallLabel = analytics.averageScore !== null ? getScoreLabel(analytics.averageScore) : null;

  const diffColors = {
    easy: { label: "Foundational", badge: "bg-[#E9F8F0] text-[#008F46] border-[#B7E7CD]", bar: "bg-[#00B85C]" },
    medium: { label: "Intermediate", badge: "bg-amber-50 text-amber-700 border-amber-200", bar: "bg-amber-500" },
    hard: { label: "Senior / Hard", badge: "bg-rose-50 text-rose-700 border-rose-200", bar: "bg-rose-500" },
  };

  return (
    <AppShell user={user}>
      <div className="space-y-8">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#008F46]">
              Insights
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-[-0.03em] text-[#101820]">
              Performance analytics
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Measure strengths, uncover weak dimensions, and track how your scores evolve across interviews.
            </p>
          </div>
          <Link
            href="/interviews/new"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#00B85C] px-5 text-sm font-semibold text-white transition hover:bg-[#008F46]"
          >
            <Plus className="h-4 w-4" />
            Practice again
          </Link>
        </section>

        {/* Hero Summary */}
        <section className="rounded-xl border border-[#1F2937] bg-[#111827] p-6 text-white sm:p-8">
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
                <p className="text-xs font-bold uppercase tracking-wider text-[#00B85C]">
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

            <div className="grid grid-cols-3 gap-6 border-t border-white/10 pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
              <div>
                <p className="text-[11px] font-medium text-slate-400">Best score</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-[#00B85C]">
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
          <section className="card-surface rounded-xl p-6 lg:col-span-7">
            <h2 className="text-base font-semibold text-[#101820]">Score trend</h2>
            <p className="mb-5 text-xs text-[#64748B]">Your last 12 scored interview sessions over time</p>
            <ScoreTrendChart data={analytics.trend} />
          </section>

          <section className="card-surface rounded-xl p-6 lg:col-span-5">
            <div className="mb-5 flex items-center gap-2">
              <Target className="h-4 w-4 text-[#00B85C]" />
              <div>
                <h2 className="text-base font-semibold text-[#101820]">Competency rubric</h2>
                <p className="text-xs text-[#64748B]">Average across all evaluated answers</p>
              </div>
            </div>
            {analytics.dimensions ? (
              <DimensionBars dimensions={analytics.dimensions} />
            ) : (
              <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F6F8FA] p-8 text-center text-xs text-[#64748B]">
                No rubric scores yet. Request AI feedback on a saved answer to populate this chart.
              </div>
            )}
          </section>
        </div>

        {/* Difficulty & Role Breakdown */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="card-surface rounded-xl p-6 lg:col-span-5">
            <h2 className="text-base font-semibold text-[#101820]">By difficulty</h2>
            <p className="mb-4 text-xs text-[#64748B]">Question exposure and average score by level</p>
            <div className="space-y-3.5">
              {analytics.difficultyBreakdown.map((bucket) => {
                const meta = diffColors[bucket.difficulty];
                return (
                  <div
                    key={bucket.difficulty}
                    className="rounded-lg border border-[#E5E7EB] bg-[#F6F8FA] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badge}`}>
                        {meta.label}
                      </span>
                      <span className="text-sm font-bold text-[#101820] tabular-nums">
                        {bucket.averageScore !== null ? `${bucket.averageScore}/100` : "—"}
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full border border-[#E5E7EB] bg-white">
                      <div
                        className={`h-full rounded-full ${meta.bar}`}
                        style={{ width: `${bucket.averageScore ?? 0}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-[#64748B] tabular-nums">
                      {bucket.count} questions · {bucket.evaluated} evaluated
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card-surface rounded-xl p-6 lg:col-span-7">
            <h2 className="text-base font-semibold text-[#101820]">By target role</h2>
            <p className="mb-4 text-xs text-[#64748B]">Readiness summary across roles you have practiced</p>
            {analytics.roleBreakdown.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      <th className="pb-3 pr-4">Role</th>
                      <th className="pb-3 px-3 text-right">Sessions</th>
                      <th className="pb-3 px-3 text-right">Completion</th>
                      <th className="pb-3 pl-3 text-right">Avg score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {analytics.roleBreakdown.map((row) => {
                      const completion =
                        row.totalQuestions > 0
                          ? Math.round((row.answeredQuestions / row.totalQuestions) * 100)
                          : 0;
                      return (
                        <tr key={row.role}>
                          <td className="py-3.5 pr-4 font-semibold text-[#101820]">{row.role}</td>
                          <td className="py-3.5 px-3 text-right tabular-nums text-[#64748B]">
                            {row.sessions}
                          </td>
                          <td className="py-3.5 px-3 text-right tabular-nums text-[#64748B]">
                            {completion}%
                          </td>
                          <td className="py-3.5 pl-3 text-right">
                            {row.averageScore !== null ? (
                              <span className="inline-flex rounded-md border border-[#B7E7CD] bg-[#E9F8F0] px-2.5 py-1 text-xs font-bold text-[#008F46] tabular-nums">
                                {row.averageScore}/100
                              </span>
                            ) : (
                              <span className="text-xs text-[#64748B]">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F6F8FA] p-10 text-center text-xs text-[#64748B]">
                Your practiced roles will appear here once you start a mock interview.
              </div>
            )}
          </section>
        </div>

        {/* Personalized Feedback Themes */}
        <div className="grid gap-6 md:grid-cols-2">
          <section className="card-surface rounded-xl p-6">
            <div className="flex items-center gap-2 text-[#008F46]">
              <CheckCircle2 className="h-5 w-5" />
              <h2 className="text-base font-semibold text-[#101820]">Your strengths</h2>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">Recurring positive signals from your AI reviews</p>
            {analytics.topStrengths.length > 0 ? (
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#334155]">
                {analytics.topStrengths.map((item, idx) => (
                  <li key={idx} className="flex gap-2.5 rounded-lg border border-[#B7E7CD] bg-[#E9F8F0] p-3">
                    <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#008F46]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-xs text-[#64748B]">
                Complete an AI evaluation to start collecting strength highlights.
              </p>
            )}
          </section>

          <section className="card-surface rounded-xl p-6">
            <div className="flex items-center gap-2 text-amber-600">
              <AlertCircle className="h-5 w-5" />
              <h2 className="text-base font-semibold text-[#101820]">Focus areas to improve</h2>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">High-impact gaps to address in your next session</p>
            {analytics.topImprovements.length > 0 ? (
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#334155]">
                {analytics.topImprovements.map((item, idx) => (
                  <li key={idx} className="flex gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                    <Target className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-xs text-[#64748B]">
                Complete an AI evaluation to surface tailored improvement suggestions.
              </p>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
