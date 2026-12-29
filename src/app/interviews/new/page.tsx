import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AppShell from "@/components/app-shell";
import NewInterviewForm from "@/app/dashboard/new-interview-form";
import { ArrowLeftIcon, BookOpenIcon, CheckCircleIcon, SparklesIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function NewInterviewPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={user}>
      <div className="space-y-6 animate-fade-up">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-slate-800"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Back to overview
          </Link>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-slate-950">
            Configure a mock interview
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Tailor the role, question style, difficulty, and focus topics. Intervexa will generate realistic prompts ready for practice and instant AI evaluation.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="brand-card-shadow rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-8">
            <NewInterviewForm />
          </section>

          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                <SparklesIcon className="h-4 w-4 text-blue-600" />
                How AI tailors your set
              </div>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-blue-900/80">
                <li className="flex gap-2">
                  <CheckCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                  Matches real hiring-bar depth for your chosen role and difficulty.
                </li>
                <li className="flex gap-2">
                  <CheckCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                  Weaves optional skills (e.g. SQL, React, AWS) naturally into prompts.
                </li>
                <li className="flex gap-2">
                  <CheckCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                  Supports both Focus Mode (one prompt at a time) and All Questions view.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <BookOpenIcon className="h-4 w-4 text-slate-500" />
                Tips for higher scores
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                <li>• For behavioral prompts, use <strong>STAR</strong> (Situation, Task, Action, Result) with concrete outcomes.</li>
                <li>• For technical prompts, explain your tradeoffs, edge cases, and why you rejected alternatives.</li>
                <li>• Try speaking out loud using the built-in microphone dictation button.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
