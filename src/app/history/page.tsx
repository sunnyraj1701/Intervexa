import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getUserAnalytics } from "@/lib/analytics";
import AppShell from "@/components/app-shell";
import HistoryClient from "./history-client";
import { PlusIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const analytics = await getUserAnalytics(user.id);

  return (
    <AppShell user={user}>
      <div className="space-y-6 animate-fade-up">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
              Archive
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-[-0.03em] text-slate-950">
              Interview history
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Search, filter, revisit, and manage all of your saved mock interview sessions.
            </p>
          </div>
          <Link
            href="/interviews/new"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <PlusIcon className="h-4 w-4" />
            New interview
          </Link>
        </section>

        <HistoryClient sessions={analytics.sessions} />
      </div>
    </AppShell>
  );
}
