"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { RecentSessionSummary } from "@/lib/analytics";
import DeleteSessionButton from "@/components/delete-session-button";
import { ArrowRightIcon, PlusIcon, SearchIcon } from "@/components/icons";
import { formatShortDate, getStatusLabel } from "@/lib/types";

type StatusFilter = "all" | "completed" | "in_progress" | "pending";
type SortOrder = "newest" | "oldest" | "highest_score";

export default function HistoryClient({ sessions }: { sessions: RecentSessionSummary[] }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sessions.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (q && !s.role.toLowerCase().includes(q)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortOrder === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortOrder === "highest_score") {
        return (b.score ?? -1) - (a.score ?? -1);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [sessions, query, statusFilter, sortOrder]);

  const filterTabs: Array<{ id: StatusFilter; label: string; count: number }> = [
    { id: "all", label: "All", count: sessions.length },
    { id: "completed", label: "Completed", count: sessions.filter((s) => s.status === "completed").length },
    { id: "in_progress", label: "In progress", count: sessions.filter((s) => s.status === "in_progress").length },
    { id: "pending", label: "Not started", count: sessions.filter((s) => s.status === "pending").length },
  ];

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="brand-card-shadow flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by role…"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="history-sort" className="text-xs font-medium text-slate-500">
              Sort
            </label>
            <select
              id="history-sort"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="highest_score">Highest score</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* List */}
      {filtered.length > 0 ? (
        <div className="grid gap-3">
          {filtered.map((session) => {
            const statusMeta = getStatusLabel(session.status);
            const pct =
              session.totalQuestions > 0
                ? Math.round((session.answeredQuestions / session.totalQuestions) * 100)
                : 0;
            const badgeStyle =
              statusMeta.tone === "emerald"
                ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                : statusMeta.tone === "blue"
                  ? "bg-blue-50 text-blue-700 ring-blue-200"
                  : "bg-slate-100 text-slate-600 ring-slate-200";

            return (
              <article
                key={session.id}
                className="brand-card-shadow flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-200 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/interviews/${session.id}`}
                      className="text-base font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {session.role}
                    </Link>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${badgeStyle}`}>
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                    <span>{formatShortDate(session.createdAt)}</span>
                    <span className="tabular-nums">
                      {session.answeredQuestions} / {session.totalQuestions} answered
                    </span>
                    <span className="tabular-nums">
                      {session.evaluatedQuestions} evaluated
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${pct === 100 ? "bg-emerald-500" : "bg-blue-600"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="tabular-nums font-medium">{pct}%</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {session.score !== null ? (
                    <div className="rounded-xl bg-slate-900 px-3 py-1.5 text-center text-white">
                      <span className="block text-sm font-bold leading-none tabular-nums">
                        {session.score}
                      </span>
                      <span className="block text-[10px] text-slate-400">score</span>
                    </div>
                  ) : (
                    <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500">
                      No score
                    </span>
                  )}

                  <Link
                    href={`/interviews/${session.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    {session.status === "completed" ? "Review" : "Resume"}
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                  <DeleteSessionButton interviewId={session.id} compact />
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-sm font-semibold text-slate-900">
            {sessions.length === 0 ? "No interview history yet" : "No sessions match your filters"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {sessions.length === 0
              ? "Every mock interview you start will be saved here automatically."
              : "Try clearing the search query or selecting a different status filter."}
          </p>
          {sessions.length === 0 && (
            <Link
              href="/interviews/new"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              <PlusIcon className="h-3.5 w-3.5" />
              Start your first session
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
