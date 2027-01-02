"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Plus, Search } from "lucide-react";
import type { RecentSessionSummary } from "@/lib/analytics";
import DeleteSessionButton from "@/components/delete-session-button";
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
      <div className="card-surface flex flex-col gap-4 rounded-xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by role…"
              className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-[#F6F8FA] pl-10 pr-3 text-sm text-[#101820] placeholder:text-[#94A3B8] transition focus:border-[#00B85C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00B85C]/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="history-sort" className="text-xs font-medium text-[#64748B]">
              Sort
            </label>
            <select
              id="history-sort"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-semibold text-[#101820] focus:border-[#00B85C] focus:outline-none"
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
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#101820] bg-[#101820] text-white"
                    : "border-[#E5E7EB] bg-white text-[#64748B] hover:border-[#00B85C] hover:text-[#101820]"
                }`}
              >
                {tab.label}
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active ? "bg-white/20 text-white" : "bg-[#F6F8FA] text-[#64748B]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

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
                ? "bg-[#E9F8F0] text-[#008F46] border-[#B7E7CD]"
                : statusMeta.tone === "blue"
                  ? "bg-[#F6F8FA] text-[#101820] border-[#D1D5DB]"
                  : "bg-[#F6F8FA] text-[#64748B] border-[#E5E7EB]";

            return (
              <article
                key={session.id}
                className="card-surface card-hover flex flex-col gap-4 rounded-xl p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/interviews/${session.id}`}
                      className="text-base font-semibold text-[#101820] hover:text-[#008F46]"
                    >
                      {session.role}
                    </Link>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle}`}>
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#64748B]">
                    <span>{formatShortDate(session.createdAt)}</span>
                    <span className="tabular-nums">
                      {session.answeredQuestions} / {session.totalQuestions} answered
                    </span>
                    <span className="tabular-nums">
                      {session.evaluatedQuestions} evaluated
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full border border-[#E5E7EB] bg-[#F6F8FA]">
                        <div
                          className="h-full rounded-full bg-[#00B85C]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-semibold tabular-nums text-[#101820]">{pct}%</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {session.score !== null ? (
                    <div className="rounded-lg bg-[#111827] px-3 py-1.5 text-center text-white">
                      <span className="block text-sm font-bold leading-none tabular-nums text-[#00B85C]">
                        {session.score}
                      </span>
                      <span className="block text-[10px] text-slate-400">score</span>
                    </div>
                  ) : (
                    <span className="rounded-lg border border-[#E5E7EB] bg-[#F6F8FA] px-3 py-2 text-xs font-medium text-[#64748B]">
                      No score
                    </span>
                  )}

                  <Link
                    href={`/interviews/${session.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#B7E7CD] bg-[#E9F8F0] px-3.5 text-xs font-semibold text-[#008F46] transition hover:bg-[#00B85C] hover:border-[#00B85C] hover:text-white"
                  >
                    {session.status === "completed" ? "Review" : "Resume"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <DeleteSessionButton interviewId={session.id} compact />
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-white px-6 py-14 text-center">
          <p className="text-sm font-semibold text-[#101820]">
            {sessions.length === 0 ? "No interview history yet" : "No sessions match your filters"}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {sessions.length === 0
              ? "Every mock interview you start will be saved here automatically."
              : "Try clearing the search query or selecting a different status filter."}
          </p>
          {sessions.length === 0 && (
            <Link
              href="/interviews/new"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#00B85C] px-4 text-xs font-semibold text-white transition hover:bg-[#008F46]"
            >
              <Plus className="h-3.5 w-3.5" />
              Start your first session
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
